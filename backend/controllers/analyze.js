import path from 'path';
import fs from 'fs-extra';
import { cloneRepo } from '../services/cloneRepo.js';
import { parseRepository } from '../services/parser.js';
import { generateDependencyDiagram } from '../services/diagrams/dependency.js';
import { generateArchitectureDiagram } from '../services/diagrams/architecture.js';
import { generateUmlDiagram } from '../services/diagrams/uml.js';
import { parseTechStack } from '../services/techStackParser.js';
import RepoDiagram from '../models/RepoDiagram.js';
import { getAuthUserId } from '../middleware/auth.js';

const IGNORED_DIRS = new Set([
    'node_modules',
    '.git',
    'dist',
    'build',
    '.next',
    'coverage'
]);

// ── Helpers ──────────────────────────────────────────────────────────────────

function normalizeRepoUrl(url) {
    if (!url) return '';
    return url.trim().replace(/\/+$/, '').replace(/\.git$/i, '').toLowerCase();
}

function isValidGitHubUrl(url) {
    const githubUrlRegex = /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/i;
    return githubUrlRegex.test(url);
}

function parseGitHubUrl(url) {
    const clean = url.trim().replace(/\/+$/, '').replace(/\.git$/i, '');
    const match = clean.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) return null;
    return { owner: match[1], repoSlug: match[2] };
}

function githubHeaders() {
    const headers = { 'User-Agent': 'RepoXRay/2.0', 'Accept': 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    return headers;
}

async function getGitHubMeta(owner, repo) {
    try {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
            headers: githubHeaders()
        });
        if (!response.ok) return null;
        const data = await response.json();
        return {
            owner: data.owner?.login || owner,
            ownerAvatar: data.owner?.avatar_url || null,
            ownerType: data.owner?.type || 'User',
            ownerProfileUrl: data.owner?.html_url || null,
            repoFullName: data.full_name || `${owner}/${repo}`,
            description: data.description || null,
            stars: data.stargazers_count ?? 0,
            forks: data.forks_count ?? 0,
            watchers: data.watchers_count ?? 0,
            openIssues: data.open_issues_count ?? 0,
            defaultBranch: data.default_branch || 'main',
            license: data.license?.spdx_id || null,
            createdAt: data.created_at || null,
            pushedAt: data.pushed_at || null,
        };
    } catch {
        return null;
    }
}

async function countFilesRecursively(dirPath) {
    let count = 0;
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
        if (entry.isDirectory()) {
            if (!IGNORED_DIRS.has(entry.name)) {
                count += await countFilesRecursively(path.join(dirPath, entry.name));
            }
        } else {
            count++;
        }
    }

    return count;
}

// ── Controller ────────────────────────────────────────────────────────────────

export async function analyzeRepository(req, res, next) {
    try {
        const { repoUrl, forceReanalyze } = req.body;

        if (!repoUrl) {
            return res.status(400).json({ success: false, error: 'repoUrl is required.' });
        }

        if (!isValidGitHubUrl(repoUrl)) {
            return res.status(400).json({ success: false, error: 'Invalid GitHub repository URL.' });
        }

        const normalizedUrl = normalizeRepoUrl(repoUrl);
        const userId = await getAuthUserId(req);

        // 1. Check MongoDB cache if not forcing re-analysis
        if (userId && !forceReanalyze) {
            try {
                const cached = await RepoDiagram.findOne({ userId, repoUrl: normalizedUrl });
                if (cached) {
                    return res.json({
                        success: true,
                        fromCache: true,
                        repoName: cached.repoName,
                        repoUrl: cached.repoUrl,
                        githubMeta: cached.githubMeta,
                        totalFiles: cached.totalFiles,
                        techStack: cached.techStack,
                        diagrams: cached.diagrams,
                        diagramData: cached.diagrams?.dependency || { nodes: [], edges: [] },
                        readme: cached.readme,
                        analyzedAt: cached.analyzedAt,
                    });
                }
            } catch (dbErr) {
                console.warn('[analyzeRepository] DB cache lookup failed:', dbErr.message);
            }
        }

        // 2. Clone repo and fetch GitHub meta in parallel
        const parsedGh = parseGitHubUrl(repoUrl);
        const [cloneResult, githubMeta] = await Promise.all([
            cloneRepo(repoUrl),
            parsedGh ? getGitHubMeta(parsedGh.owner, parsedGh.repoSlug) : Promise.resolve(null)
        ]);

        const { tempPath, repoName } = cloneResult;
        const totalFiles = await countFilesRecursively(tempPath);
        const parsedFiles = await parseRepository(tempPath);

        const diagrams = {
            dependency: generateDependencyDiagram(parsedFiles),
            architecture: generateArchitectureDiagram(parsedFiles),
            uml: generateUmlDiagram(parsedFiles)
        };

        // Parse Tech Stack
        const techStack = await parseTechStack(tempPath);

        // Read README.md
        let readme = null;
        const possibleReadmeNames = ['README.md', 'readme.md', 'Readme.md', 'README.MD'];
        for (const name of possibleReadmeNames) {
            const readmePath = path.join(tempPath, name);
            if (await fs.pathExists(readmePath)) {
                readme = await fs.readFile(readmePath, 'utf-8');
                break;
            }
        }

        const diagramData = {
            repoName,
            repoUrl: normalizedUrl,
            githubMeta,
            totalFiles,
            techStack,
            readme,
            diagrams,
            analyzedAt: new Date(),
        };

        // 3. Save / Update in MongoDB for this user
        if (userId) {
            try {
                await RepoDiagram.findOneAndUpdate(
                    { userId, repoUrl: normalizedUrl },
                    { ...diagramData, userId },
                    { upsert: true, new: true }
                );
            } catch (dbSaveErr) {
                console.error('[analyzeRepository] Failed to save DB record:', dbSaveErr.message);
            }
        }

        return res.json({
            success: true,
            fromCache: false,
            clonedTo: tempPath,
            diagramData: diagrams.dependency,
            ...diagramData,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Controller: Get User's Diagram History
 * GET /api/analyze/history
 */
export async function getDiagramHistory(req, res, next) {
    try {
        const userId = req.auth?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Authentication required.' });
        }

        const history = await RepoDiagram.find({ userId })
            .sort({ updatedAt: -1 })
            .select('repoName repoUrl githubMeta techStack totalFiles analyzedAt updatedAt');

        return res.json({
            success: true,
            history
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Controller: Delete a Diagram History Item
 * DELETE /api/analyze/history/:id
 */
export async function deleteDiagramHistoryItem(req, res, next) {
    try {
        const userId = req.auth?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Authentication required.' });
        }

        const { id } = req.params;
        const deleted = await RepoDiagram.findOneAndDelete({ _id: id, userId });
        if (!deleted) {
            return res.status(404).json({ success: false, error: 'History item not found.' });
        }

        return res.json({ success: true, message: 'Deleted successfully.' });
    } catch (error) {
        next(error);
    }
}
