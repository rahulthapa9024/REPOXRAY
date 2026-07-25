import path from 'path';
import fs from 'fs-extra';
import { cloneRepo } from '../services/cloneRepo.js';
import { parseTechStack } from '../services/techStackParser.js';
import { askGemini } from '../services/gemini.js';

const IGNORED_DIRS = new Set([
    'node_modules', '.git', 'dist', 'build', '.next', 'coverage', '__pycache__', '.venv', 'vendor'
]);

// ── Helpers ──────────────────────────────────────────────────────────────────

function isValidGitHubUrl(url) {
    const githubUrlRegex = /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/i;
    return githubUrlRegex.test(url);
}

/** Build common headers for GitHub API requests, including token if available. */
function githubHeaders() {
    const headers = { 'User-Agent': 'RepoXRay/2.0', 'Accept': 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    return headers;
}

// ── Language Stats ────────────────────────────────────────────────────────────

async function getLanguageStats(dirPath) {
    const extCounts = {};
    const extMap = {
        '.js': 'JavaScript', '.jsx': 'JavaScript', '.mjs': 'JavaScript', '.cjs': 'JavaScript',
        '.ts': 'TypeScript', '.tsx': 'TypeScript',
        '.py': 'Python',
        '.java': 'Java',
        '.go': 'Go',
        '.rb': 'Ruby',
        '.rs': 'Rust',
        '.cpp': 'C++', '.cc': 'C++', '.cxx': 'C++',
        '.c': 'C',
        '.cs': 'C#',
        '.php': 'PHP',
        '.swift': 'Swift',
        '.kt': 'Kotlin',
        '.html': 'HTML',
        '.css': 'CSS', '.scss': 'SCSS', '.sass': 'SCSS',
        '.json': 'JSON',
        '.yaml': 'YAML', '.yml': 'YAML',
        '.md': 'Markdown',
        '.sh': 'Shell', '.bash': 'Shell',
        '.dart': 'Dart',
        '.lua': 'Lua',
        '.r': 'R',
        '.vue': 'Vue',
        '.svelte': 'Svelte',
        '.ex': 'Elixir', '.exs': 'Elixir',
        '.hs': 'Haskell',
        '.scala': 'Scala',
        '.tf': 'Terraform',
        '.toml': 'TOML',
    };

    async function walk(dir) {
        let entries;
        try { entries = await fs.readdir(dir, { withFileTypes: true }); }
        catch { return; }
        for (const entry of entries) {
            if (entry.isDirectory()) {
                if (!IGNORED_DIRS.has(entry.name)) await walk(path.join(dir, entry.name));
            } else {
                const ext = path.extname(entry.name).toLowerCase();
                const lang = extMap[ext];
                if (lang) extCounts[lang] = (extCounts[lang] || 0) + 1;
            }
        }
    }
    await walk(dirPath);
    const total = Object.values(extCounts).reduce((s, n) => s + n, 0);
    if (total === 0) return [];
    return Object.entries(extCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([lang, count]) => ({ lang, count, percent: Math.round((count / total) * 100) }));
}

// ── File Counter ──────────────────────────────────────────────────────────────

async function countFiles(dirPath) {
    let count = 0;
    async function walk(dir) {
        let entries;
        try { entries = await fs.readdir(dir, { withFileTypes: true }); }
        catch { return; }
        for (const entry of entries) {
            if (entry.isDirectory()) {
                if (!IGNORED_DIRS.has(entry.name)) await walk(path.join(dir, entry.name));
            } else { count++; }
        }
    }
    await walk(dirPath);
    return count;
}

// ── GitHub API calls ──────────────────────────────────────────────────────────

/** Fetch core repo metadata from GitHub REST API. */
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
            networkCount: data.network_count ?? 0,
            subscribersCount: data.subscribers_count ?? 0,
            defaultBranch: data.default_branch || 'main',
            license: data.license?.spdx_id || null,
            licenseName: data.license?.name || null,
            createdAt: data.created_at || null,
            updatedAt: data.updated_at || null,
            pushedAt: data.pushed_at || null,
            homepage: data.homepage || null,
            topics: data.topics || [],
            size: data.size || 0,
            isPrivate: data.private ?? false,
            isArchived: data.archived ?? false,
            isFork: data.fork ?? false,
            hasWiki: data.has_wiki ?? false,
            language: data.language || null, // GitHub's primary language
        };
    } catch { return null; }
}

/** Fetch top contributors (up to 10) from GitHub API. */
async function getContributors(owner, repo) {
    try {
        const response = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/contributors?per_page=10&anon=false`,
            { headers: githubHeaders() }
        );
        if (!response.ok) return [];
        const data = await response.json();
        if (!Array.isArray(data)) return [];
        return data.map(c => ({
            login: c.login,
            avatarUrl: c.avatar_url,
            profileUrl: c.html_url,
            contributions: c.contributions,
            type: c.type, // 'User' | 'Bot'
        }));
    } catch { return []; }
}

/**
 * Estimate commit count by fetching the last page of commits via Link header.
 * Falls back to counting a single page if Link header is absent (< 30 commits).
 */
async function getCommitCount(owner, repo, defaultBranch = 'main') {
    try {
        const response = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/commits?sha=${defaultBranch}&per_page=1`,
            { headers: githubHeaders() }
        );
        if (!response.ok) return null;

        const linkHeader = response.headers.get('Link');
        if (linkHeader) {
            // Link: <...?page=N>; rel="last"
            const match = linkHeader.match(/[?&]page=(\d+)>;\s*rel="last"/);
            if (match) return parseInt(match[1], 10);
        }
        // Fewer than 1 page — count manually
        const data = await response.json();
        return Array.isArray(data) ? data.length : null;
    } catch { return null; }
}

/** Fetch recent releases (up to 3). */
async function getRecentReleases(owner, repo) {
    try {
        const response = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/releases?per_page=3`,
            { headers: githubHeaders() }
        );
        if (!response.ok) return [];
        const data = await response.json();
        if (!Array.isArray(data)) return [];
        return data.map(r => ({
            tagName: r.tag_name,
            name: r.name || r.tag_name,
            publishedAt: r.published_at,
            htmlUrl: r.html_url,
            prerelease: r.prerelease,
        }));
    } catch { return []; }
}

// ── README Reader ─────────────────────────────────────────────────────────────

async function readReadme(tempPath) {
    const candidates = ['README.md', 'readme.md', 'Readme.md', 'README.MD', 'README', 'readme.txt', 'README.rst'];
    for (const name of candidates) {
        const p = path.join(tempPath, name);
        if (await fs.pathExists(p)) return await fs.readFile(p, 'utf-8');
    }
    return null;
}

// ── Combined AI Analysis (single Gemini call) ──────────────────────────────

/**
 * Single Gemini call that returns BOTH the README summary AND the code insights.
 * Combining them into one request halves the quota usage per analysis.
 *
 * @returns {Promise<{aiSummary: object|null, codeInsights: object|null}>}
 */
async function analyzeRepo({ readme, repoName, techStack, languageStats, totalFiles, githubMeta }) {
    // Build the README section — include truncated content or a note if absent
    const readmeSection = readme
        ? `README content (first 6 000 chars):
---
${readme.slice(0, 6000)}
---`
        : 'README: not present in this repository.';

    const prompt = `You are a senior developer and software architect analyzing the GitHub repository "${repoName}".

Repository metadata:
- Description: ${githubMeta?.description || 'none'}
- Primary language: ${githubMeta?.language || 'Unknown'}
- Stars: ${githubMeta?.stars ?? 0}, Forks: ${githubMeta?.forks ?? 0}
- Topics: ${githubMeta?.topics?.join(', ') || 'none'}
- Total files: ${totalFiles}
Detected tech stack: ${techStack.join(', ') || 'Unknown'}
Language distribution: ${languageStats.slice(0, 5).map(l => `${l.lang} ${l.percent}%`).join(', ')}

${readmeSection}

Return a single JSON object with exactly these two top-level keys: "aiSummary" and "codeInsights".

"aiSummary" should be ${readme ? 'based on the README above' : 'null (no README available)'} and contain:
{
  "summary": "2-3 sentence overview of what this project does and why it matters",
  "purpose": "One sentence — what specific problem does it solve?",
  "keyFeatures": ["feature 1", "feature 2", "feature 3", "feature 4"],
  "gettingStarted": "Brief description of installation/setup steps",
  "targetAudience": "Who is this project for?"
}

"codeInsights" should be based on the tech stack and metadata:
{
  "architectureType": "e.g. Monolith, Microservices, Serverless, JAMstack, MVC, etc.",
  "complexityLevel": "Low | Medium | High",
  "complexityReason": "One sentence explaining the complexity rating",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "useCases": ["use case 1", "use case 2"],
  "developerNote": "A one-sentence practical tip or observation for developers working on this repo"
}

Respond with raw JSON only.`;

    try {
        const raw = await askGemini(prompt, { maxOutputTokens: 2048, jsonMode: true, maxRetries: 1 });
        const parsed = extractJson(raw);
        if (!parsed) throw new Error('Could not extract JSON from Gemini response');
        return {
            aiSummary:    parsed.aiSummary    ?? null,
            codeInsights: parsed.codeInsights ?? null,
        };
    } catch (err) {
        console.error('[analyzeRepo] Failed:', err.message);
        return { aiSummary: null, codeInsights: null };
    }
}

// ── Controller ────────────────────────────────────────────────────────────────

export async function getRepoOverview(req, res, next) {
    let tempPath = null;
    try {
        const { repoUrl } = req.body;

        if (!repoUrl) {
            return res.status(400).json({ success: false, error: 'repoUrl is required.' });
        }
        if (!isValidGitHubUrl(repoUrl)) {
            return res.status(400).json({ success: false, error: 'Invalid GitHub repository URL.' });
        }

        // Extract owner and repo name from URL
        const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?$/i);
        if (!match) {
            return res.status(400).json({ success: false, error: 'Could not parse GitHub URL.' });
        }
        const [, owner, repoSlug] = match;

        // Kick off GitHub API fetches and repo clone in parallel
        const [githubMeta, cloneResult] = await Promise.all([
            getGitHubMeta(owner, repoSlug),
            cloneRepo(repoUrl),
        ]);

        tempPath = cloneResult.tempPath;
        const { repoName } = cloneResult;
        const defaultBranch = githubMeta?.defaultBranch || 'main';

        // File analysis + GitHub extras in parallel
        const [techStack, languageStats, totalFiles, readme, contributors, commitCount, releases] =
            await Promise.all([
                parseTechStack(tempPath),
                getLanguageStats(tempPath),
                countFiles(tempPath),
                readReadme(tempPath),
                getContributors(owner, repoSlug),
                getCommitCount(owner, repoSlug, defaultBranch),
                getRecentReleases(owner, repoSlug),
            ]);

        // Single AI call for both README summary + code insights (saves 50% quota)
        const { aiSummary, codeInsights } = await analyzeRepo({
            readme,
            repoName,
            techStack,
            languageStats,
            totalFiles,
            githubMeta,
        });

        // Clean up temp clone
        fs.remove(tempPath).catch(() => {});
        tempPath = null;

        return res.json({
            success: true,
            repoName,
            repoUrl,
            githubMeta,
            techStack,
            languageStats,
            totalFiles,
            contributors,
            commitCount,
            releases,
            readme,
            aiSummary,
            codeInsights,
        });
    } catch (error) {
        if (tempPath) fs.remove(tempPath).catch(() => {});
        next(error);
    }
}
