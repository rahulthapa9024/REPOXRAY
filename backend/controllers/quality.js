import path from 'path';
import fs from 'fs-extra';
import { cloneRepo } from '../services/cloneRepo.js';
import { parseRepository } from '../services/parser.js';
import { askGemini } from '../services/gemini.js';
import RepoQuality from '../models/RepoQuality.js';

const IGNORED_DIRS = new Set([
    'node_modules', '.git', 'dist', 'build', '.next', 'coverage', '__pycache__', '.venv', 'vendor'
]);

function isValidGitHubUrl(url) {
    const githubUrlRegex = /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/i;
    return githubUrlRegex.test(url);
}

function parseGitHubUrl(url) {
    const clean = url.trim().replace(/\.git$/, '');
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
    } catch { return null; }
}

/**
 * Recursively collect all relative file paths (excluding ignored dirs).
 */
async function collectFilePaths(dirPath, basePath, paths = []) {
    let entries;
    try {
        entries = await fs.readdir(dirPath, { withFileTypes: true });
    } catch {
        return paths;
    }

    for (const entry of entries) {
        if (entry.isDirectory()) {
            if (!IGNORED_DIRS.has(entry.name)) {
                await collectFilePaths(path.join(dirPath, entry.name), basePath, paths);
            }
        } else {
            paths.push(path.relative(basePath, path.join(dirPath, entry.name)));
        }
    }
    return paths;
}

/**
 * Calculate grade from overall score.
 */
function calculateGrade(score) {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 50) return 'D';
    return 'F';
}

/**
 * Evaluates the 6 comprehensive quality pillars with deterministic heuristics.
 */
async function evaluatePillars(tempPath, parsedFiles, allPaths) {
    const sourceFiles = allPaths.filter(p => ['.js', '.jsx', '.ts', '.tsx', '.py', '.go', '.rs', '.java', '.c', '.cpp', '.php', '.rb', '.cs'].includes(path.extname(p).toLowerCase()));
    
    // -------------------------------------------------------------
    // 1. Architecture & Structure (Weight: 20%)
    // -------------------------------------------------------------
    const topLevelDirs = new Set();
    for (const p of allPaths) {
        const parts = p.split(path.sep);
        if (parts.length > 1) topLevelDirs.add(parts[0]);
    }
    const recognizedPatterns = ['src', 'lib', 'components', 'pages', 'app', 'routes', 'controllers', 'services', 'models', 'utils', 'helpers', 'hooks', 'tests', 'test', '__tests__', 'api', 'middleware', 'public', 'config'];
    const matchedPatterns = [...topLevelDirs].filter(d => recognizedPatterns.includes(d.toLowerCase()));
    
    // Naming conventions check (camelCase, kebab-case, or PascalCase)
    const validNamingRegex = /^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)*$/;
    const wellNamedCount = sourceFiles.filter(p => validNamingRegex.test(path.basename(p))).length;
    const namingRatio = sourceFiles.length > 0 ? (wellNamedCount / sourceFiles.length) : 1;

    let archScore = 50;
    if (matchedPatterns.length >= 3) archScore += 30;
    else if (matchedPatterns.length >= 1) archScore += 15;
    if (topLevelDirs.size > 0 && topLevelDirs.size <= 12) archScore += 10;
    if (namingRatio >= 0.85) archScore += 10;
    archScore = Math.min(100, Math.max(10, archScore));

    const archPillar = {
        id: 'architecture',
        title: 'Architecture & Structure',
        weight: 20,
        score: archScore,
        summary: `${matchedPatterns.length} standard architectural layers detected (${matchedPatterns.slice(0, 5).join(', ') || 'flat layout'}).`,
        items: [
            {
                label: 'Layered Folder Structure',
                status: matchedPatterns.length >= 2 ? 'pass' : (matchedPatterns.length === 1 ? 'warn' : 'fail'),
                note: matchedPatterns.length > 0 ? `Recognized: ${matchedPatterns.join(', ')}` : 'Flat structure, missing standard modular folders'
            },
            {
                label: 'Consistent Naming Conventions',
                status: namingRatio >= 0.85 ? 'pass' : 'warn',
                note: `${Math.round(namingRatio * 100)}% of source files adhere to standardized naming conventions`
            },
            {
                label: 'Top-Level Cleanliness',
                status: topLevelDirs.size <= 12 ? 'pass' : 'warn',
                note: `${topLevelDirs.size} top-level directories present`
            }
        ]
    };

    // -------------------------------------------------------------
    // 2. Code Health & Complexity (Weight: 20%)
    // -------------------------------------------------------------
    const hotspots = [];
    let totalLines = 0;
    
    for (const f of parsedFiles) {
        const lines = (f.content || '').split('\n').length;
        totalLines += lines;
        if (lines > 350) {
            hotspots.push({
                filePath: f.path,
                lines,
                reason: `Exceeds 350 lines (${lines} LOC). Violates Single Responsibility Principle.`
            });
        }
    }
    hotspots.sort((a, b) => b.lines - a.lines);

    const avgLines = parsedFiles.length > 0 ? Math.round(totalLines / parsedFiles.length) : 0;
    let healthScore = 100;
    // Deduct for monolithic files
    healthScore -= Math.min(45, hotspots.length * 8);
    // Deduct if average file size is unusually high
    if (avgLines > 200) healthScore -= 15;
    else if (avgLines > 120) healthScore -= 5;
    healthScore = Math.min(100, Math.max(20, healthScore));

    const healthPillar = {
        id: 'health',
        title: 'Code Health & Complexity',
        weight: 20,
        score: healthScore,
        summary: `Average file size: ${avgLines} lines. ${hotspots.length} monolithic file(s) identified (>350 LOC).`,
        items: [
            {
                label: 'Monolithic "God File" Prevention',
                status: hotspots.length === 0 ? 'pass' : (hotspots.length <= 3 ? 'warn' : 'fail'),
                note: hotspots.length === 0 ? 'No files exceed 350 lines limit' : `${hotspots.length} file(s) exceed 350 LOC limit`
            },
            {
                label: 'Average Module Density',
                status: avgLines <= 150 ? 'pass' : 'warn',
                note: `Average ${avgLines} lines per source file`
            },
            {
                label: 'Modular Decomposition',
                status: parsedFiles.length > 5 ? 'pass' : 'warn',
                note: `${parsedFiles.length} parsed code modules tracked`
            }
        ]
    };

    // -------------------------------------------------------------
    // 3. Testing & QA (Weight: 15%)
    // -------------------------------------------------------------
    const testFiles = allPaths.filter(p => {
        const lower = p.toLowerCase();
        return /\.(test|spec)\.[jt]sx?$/.test(lower) ||
            lower.includes('__tests__') ||
            lower.includes('/test/') ||
            lower.includes('/tests/') ||
            lower.endsWith('_test.go') ||
            lower.endsWith('test_.py') ||
            lower.endsWith('_test.py');
    });

    let hasPackageJson = false;
    let hasTestScript = false;
    let testFrameworkFound = 'None detected';
    try {
        const pkgPath = path.join(tempPath, 'package.json');
        if (await fs.pathExists(pkgPath)) {
            hasPackageJson = true;
            const pkg = await fs.readJson(pkgPath);
            const scriptTest = pkg.scripts?.test || '';
            if (scriptTest && !scriptTest.includes('no test specified')) {
                hasTestScript = true;
            }
            const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
            const detected = [];
            if (allDeps.jest) detected.push('Jest');
            if (allDeps.vitest) detected.push('Vitest');
            if (allDeps.mocha) detected.push('Mocha');
            if (allDeps.cypress) detected.push('Cypress');
            if (allDeps.playwright || allDeps['@playwright/test']) detected.push('Playwright');
            if (allDeps['@testing-library/react']) detected.push('React Testing Library');
            if (detected.length > 0) testFrameworkFound = detected.join(', ');
        }
    } catch { /* ignore json parse errors */ }

    const testRatio = sourceFiles.length > 0 ? (testFiles.length / sourceFiles.length) : 0;
    let testScore = 0;
    if (testFiles.length > 0) testScore += 40;
    if (testRatio >= 0.2) testScore += 30;
    else if (testRatio > 0.05) testScore += 15;
    if (hasTestScript) testScore += 20;
    if (testFrameworkFound !== 'None detected') testScore += 10;
    testScore = Math.min(100, Math.max(10, testScore));

    const testPillar = {
        id: 'testing',
        title: 'Testing & QA',
        weight: 15,
        score: testScore,
        summary: testFiles.length > 0
            ? `${testFiles.length} test suite file(s) found across ${sourceFiles.length} source files (${Math.round(testRatio * 100)}% ratio).`
            : 'No automated test files or test runner discovered.',
        items: [
            {
                label: 'Automated Test Files',
                status: testFiles.length >= 3 ? 'pass' : (testFiles.length > 0 ? 'warn' : 'fail'),
                note: testFiles.length > 0 ? `${testFiles.length} test files detected` : 'Zero test files found in repository'
            },
            {
                label: 'Test-to-Source Coverage Signal',
                status: testRatio >= 0.15 ? 'pass' : (testRatio > 0 ? 'warn' : 'fail'),
                note: `${Math.round(testRatio * 100)}% test-to-source file ratio`
            },
            {
                label: 'Configured Test Runner',
                status: hasTestScript ? 'pass' : 'warn',
                note: hasTestScript ? `Framework: ${testFrameworkFound}` : 'No active test runner command in scripts'
            }
        ]
    };

    // -------------------------------------------------------------
    // 4. Security & Hygiene (Weight: 15%)
    // -------------------------------------------------------------
    const hasGitignore = await fs.pathExists(path.join(tempPath, '.gitignore'));
    const hasEnvExample = allPaths.some(p => {
        const b = path.basename(p).toLowerCase();
        return b === '.env.example' || b === '.env.sample' || b === '.env.template';
    });
    const hasCommittedEnv = allPaths.some(p => {
        const b = path.basename(p).toLowerCase();
        return b === '.env' || b === '.env.local' || b === '.env.production';
    });
    const hasCommittedKeys = allPaths.some(p => {
        const ext = path.extname(p).toLowerCase();
        return ['.pem', '.key', '.p12', '.pfx'].includes(ext) || path.basename(p) === 'id_rsa';
    });
    const hasLockfile = allPaths.some(p => ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'cargo.lock', 'poetry.lock', 'gemfile.lock'].includes(path.basename(p).toLowerCase()));

    let secScore = 40;
    if (hasGitignore) secScore += 25;
    if (hasLockfile) secScore += 20;
    if (hasEnvExample) secScore += 15;
    if (hasCommittedEnv || hasCommittedKeys) secScore -= 50;
    secScore = Math.min(100, Math.max(10, secScore));

    const secPillar = {
        id: 'security',
        title: 'Security & Hygiene',
        weight: 15,
        score: secScore,
        summary: (hasCommittedEnv || hasCommittedKeys)
            ? 'CRITICAL WARNING: Unencrypted environment files or private keys were committed to git!'
            : 'Clean environment hygiene. No committed credentials or leaked secrets found.',
        items: [
            {
                label: 'Committed Secret Prevention',
                status: (!hasCommittedEnv && !hasCommittedKeys) ? 'pass' : 'fail',
                note: (!hasCommittedEnv && !hasCommittedKeys) ? 'Clean: No committed .env or private key files' : 'CRITICAL: Leaked .env or private key in git tree'
            },
            {
                label: 'Environment Template (.env.example)',
                status: hasEnvExample ? 'pass' : 'warn',
                note: hasEnvExample ? '.env.example template present' : 'Missing .env.example configuration template'
            },
            {
                label: 'Git Exclusion Rules (.gitignore)',
                status: hasGitignore ? 'pass' : 'fail',
                note: hasGitignore ? '.gitignore properly configured' : 'Missing .gitignore file'
            },
            {
                label: 'Lockfile Reproducibility',
                status: hasLockfile ? 'pass' : 'warn',
                note: hasLockfile ? 'Lockfile present for deterministic builds' : 'No lockfile found (builds may drift)'
            }
        ]
    };

    // -------------------------------------------------------------
    // 5. Documentation & DX (Weight: 15%)
    // -------------------------------------------------------------
    let readmePath = null;
    let readmeLength = 0;
    for (const p of allPaths) {
        if (/^readme(\.md|\.txt|\.markdown)?$/i.test(path.basename(p))) {
            readmePath = p;
            try {
                const stat = await fs.stat(path.join(tempPath, p));
                readmeLength = stat.size;
            } catch {}
            break;
        }
    }
    const hasLicense = allPaths.some(p => /^license(\.md|\.txt)?$/i.test(path.basename(p)));
    const hasContributing = allPaths.some(p => /^contributing(\.md|\.txt)?$/i.test(path.basename(p)));

    let docScore = 15;
    if (readmePath) {
        docScore += 35;
        if (readmeLength > 1500) docScore += 25;
        else if (readmeLength > 400) docScore += 15;
    }
    if (hasLicense) docScore += 15;
    if (hasContributing) docScore += 10;
    docScore = Math.min(100, Math.max(10, docScore));

    const docPillar = {
        id: 'documentation',
        title: 'Documentation & DX',
        weight: 15,
        score: docScore,
        summary: readmePath
            ? `README detected (~${Math.round(readmeLength / 1024)} KB). ${hasLicense ? 'License present.' : 'No LICENSE file.'}`
            : 'No README documentation found.',
        items: [
            {
                label: 'README Documentation',
                status: (readmePath && readmeLength > 500) ? 'pass' : (readmePath ? 'warn' : 'fail'),
                note: readmePath ? `README.md found (${Math.round(readmeLength / 1024 * 10) / 10} KB)` : 'Missing README documentation'
            },
            {
                label: 'Open Source License',
                status: hasLicense ? 'pass' : 'warn',
                note: hasLicense ? 'LICENSE file present' : 'Missing LICENSE file (legal ambiguity)'
            },
            {
                label: 'Contribution Guidelines',
                status: hasContributing ? 'pass' : 'warn',
                note: hasContributing ? 'CONTRIBUTING guide present' : 'No CONTRIBUTING.md found'
            }
        ]
    };

    // -------------------------------------------------------------
    // 6. CI/CD & DevOps (Weight: 15%)
    // -------------------------------------------------------------
    const hasWorkflows = allPaths.some(p => p.includes('.github/workflows') && (p.endsWith('.yml') || p.endsWith('.yaml')));
    const hasDockerfile = allPaths.some(p => path.basename(p).toLowerCase() === 'dockerfile' || path.basename(p).toLowerCase().startsWith('docker-compose'));
    const hasLinter = allPaths.some(p => {
        const b = path.basename(p).toLowerCase();
        return b.includes('eslint') || b.includes('prettier') || b.includes('biome') || b.includes('oxlint') || b === '.editorconfig';
    });

    let devopsScore = 20;
    if (hasWorkflows) devopsScore += 40;
    if (hasLinter) devopsScore += 25;
    if (hasDockerfile) devopsScore += 15;
    devopsScore = Math.min(100, Math.max(10, devopsScore));

    const devopsPillar = {
        id: 'devops',
        title: 'CI/CD & Automation',
        weight: 15,
        score: devopsScore,
        summary: hasWorkflows
            ? 'Automated GitHub Actions CI/CD workflows detected.'
            : 'No automated CI/CD deployment or test pipelines detected.',
        items: [
            {
                label: 'Automated CI/CD Workflows',
                status: hasWorkflows ? 'pass' : 'warn',
                note: hasWorkflows ? 'GitHub Actions workflows detected' : 'No CI workflow files in .github/workflows'
            },
            {
                label: 'Code Quality Linters & Formatters',
                status: hasLinter ? 'pass' : 'warn',
                note: hasLinter ? 'Linter/formatter configuration present' : 'No ESLint, Prettier, or Biome configuration found'
            },
            {
                label: 'Containerization / Docker',
                status: hasDockerfile ? 'pass' : 'warn',
                note: hasDockerfile ? 'Dockerfile / compose configuration found' : 'No container configuration detected'
            }
        ]
    };

    const pillars = [archPillar, healthPillar, testPillar, secPillar, docPillar, devopsPillar];

    // Compute composite weighted overall score
    const overallScore = Math.round(
        pillars.reduce((acc, p) => acc + (p.score * p.weight) / 100, 0)
    );

    return {
        pillars,
        overallScore,
        hotspots: hotspots.slice(0, 10),
        stats: {
            totalFiles: allPaths.length,
            sourceFiles: sourceFiles.length,
            hotspotsCount: hotspots.length
        }
    };
}

/**
 * Generate Gemini AI contextual review.
 */
async function generateGeminiQualityReview({ repoName, pillars, overallScore, hotspots, allPaths, tempPath }) {
    // Read README sample if available
    let readmeSnippet = '';
    try {
        const possibleReadme = ['README.md', 'readme.md', 'README.txt'];
        for (const name of possibleReadme) {
            const p = path.join(tempPath, name);
            if (await fs.pathExists(p)) {
                const content = await fs.readFile(p, 'utf-8');
                readmeSnippet = content.slice(0, 1800);
                break;
            }
        }
    } catch {}

    const prompt = `You are a Principal Software Architect auditing a GitHub repository for code quality, technical debt, and maintainability.

Repository: ${repoName}
Overall Heuristic Score: ${overallScore}/100
Pillars Evaluated:
${pillars.map(p => `- ${p.title}: ${p.score}/100 (${p.summary})`).join('\n')}

Large Monolithic Files Identified:
${hotspots.length > 0 ? hotspots.slice(0, 5).map(h => `  * ${h.filePath} (${h.lines} lines)`).join('\n') : '  * None (>350 LOC)'}

README Excerpt:
"""
${readmeSnippet || 'No README provided'}
"""

Provide a rigorous, structured quality assessment in JSON format with these exact fields:
{
  "overallInsight": "2-3 crisp sentences providing an executive summary of this codebase's maturity, architecture, and maintainability.",
  "technicalDebtIndex": "Low" | "Moderate" | "High" | "Critical",
  "architecturalSummary": "1-2 sentences on architectural pattern and domain separation.",
  "strengths": [
    "Concrete, specific strength 1",
    "Concrete, specific strength 2",
    "Concrete, specific strength 3"
  ],
  "criticalRisks": [
    "Actionable critical risk or maintenance debt 1",
    "Actionable critical risk or maintenance debt 2"
  ],
  "actionableRefactorings": [
    {
      "title": "Short title (e.g., Decompose Monolithic Controllers)",
      "impact": "High" | "Medium" | "Low",
      "effort": "Low" | "Medium" | "High",
      "description": "Concrete explanation of how to refactor and what pattern to use."
    },
    {
      "title": "Second refactoring suggestion",
      "impact": "High" | "Medium" | "Low",
      "effort": "Low" | "Medium" | "High",
      "description": "Concrete explanation."
    },
    {
      "title": "Third refactoring suggestion",
      "impact": "High" | "Medium" | "Low",
      "effort": "Low" | "Medium" | "High",
      "description": "Concrete explanation."
    }
  ]
}

Return ONLY valid JSON.`;

    try {
        const aiResponse = await askGemini(prompt, {
            maxOutputTokens: 1400,
            temperature: 0.25,
            jsonMode: true,
            maxRetries: 2
        });

        const cleaned = aiResponse
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();

        return JSON.parse(cleaned);
    } catch (err) {
        console.warn('[Quality] Gemini AI review failed, falling back to heuristic summary:', err.message);
        return {
            overallInsight: `Repository ${repoName} scored ${overallScore}/100 across architectural, testing, security, and maintenance indicators.`,
            technicalDebtIndex: overallScore >= 80 ? 'Low' : (overallScore >= 60 ? 'Moderate' : 'High'),
            architecturalSummary: 'Standard modular repository architecture evaluated via static heuristic signals.',
            strengths: [
                'Heuristic checks successfully completed across 6 quality dimensions',
                overallScore >= 70 ? 'Satisfactory overall structure and module organization' : 'Baseline repository foundation established'
            ],
            criticalRisks: [
                hotspots.length > 0 ? `${hotspots.length} monolithic file(s) exceeding complexity boundaries` : 'Ensure test coverage is actively monitored'
            ],
            actionableRefactorings: [
                {
                    title: 'Refactor Monolithic Files',
                    impact: 'High',
                    effort: 'Medium',
                    description: 'Decompose files exceeding 350 lines into dedicated single-responsibility submodules.'
                }
            ]
        };
    }
}

/**
 * Controller: Analyze Code Quality
 * POST /api/quality
 */
export async function analyzeCodeQuality(req, res, next) {
    let tempPath = null;
    try {
        const { repoUrl, forceReanalyze = false } = req.body;
        const userId = req.auth?.userId;

        if (!repoUrl) {
            return res.status(400).json({ success: false, error: 'repoUrl is required.' });
        }
        if (!isValidGitHubUrl(repoUrl)) {
            return res.status(400).json({ success: false, error: 'Invalid GitHub repository URL.' });
        }

        const normalizedUrl = repoUrl.toLowerCase().trim().replace(/\.git$/, '');

        // 1. Check MongoDB Cache if not forced
        if (!forceReanalyze && userId) {
            try {
                const cached = await RepoQuality.findOne({ userId, repoUrl: normalizedUrl });
                if (cached) {
                    return res.json({
                        success: true,
                        fromCache: true,
                        repoName: cached.repoName,
                        repoUrl: cached.repoUrl,
                        githubMeta: cached.githubMeta,
                        overallScore: cached.overallScore,
                        grade: cached.grade,
                        technicalDebtIndex: cached.technicalDebtIndex,
                        pillars: cached.pillars,
                        aiReview: cached.aiReview,
                        hotspots: cached.hotspots,
                        totalFiles: cached.totalFiles,
                        sourceFiles: cached.sourceFiles,
                        analyzedAt: cached.analyzedAt
                    });
                }
            } catch (cacheErr) {
                console.warn('[Quality] Cache check failed:', cacheErr.message);
            }
        }

        // 2. Extract GitHub repo details and fetch GitHub metadata in parallel
        const parsed = parseGitHubUrl(repoUrl);
        const githubMetaPromise = parsed ? getGitHubMeta(parsed.owner, parsed.repoSlug) : Promise.resolve(null);
        const clonePromise = cloneRepo(repoUrl);

        const [cloneResult, githubMeta] = await Promise.all([clonePromise, githubMetaPromise]);
        tempPath = cloneResult.tempPath;
        const repoName = cloneResult.repoName;

        const [parsedFiles, allPaths] = await Promise.all([
            parseRepository(tempPath),
            collectFilePaths(tempPath, tempPath)
        ]);

        // 3. Evaluate 6 deterministic pillars
        const { pillars, overallScore, hotspots, stats } = await evaluatePillars(tempPath, parsedFiles, allPaths);
        const grade = calculateGrade(overallScore);

        // 4. Gemini AI Review
        const aiReview = await generateGeminiQualityReview({
            repoName,
            pillars,
            overallScore,
            hotspots,
            allPaths,
            tempPath
        });

        const technicalDebtIndex = aiReview?.technicalDebtIndex || (overallScore >= 80 ? 'Low' : (overallScore >= 60 ? 'Moderate' : 'High'));

        // Clean up temp repo clone directory
        fs.remove(tempPath).catch(() => {});
        tempPath = null;

        const qualityData = {
            repoName,
            repoUrl: normalizedUrl,
            githubMeta,
            overallScore,
            grade,
            technicalDebtIndex,
            pillars,
            aiReview,
            hotspots,
            totalFiles: stats.totalFiles,
            sourceFiles: stats.sourceFiles,
            analyzedAt: new Date()
        };

        // 5. Persist to MongoDB
        if (userId) {
            try {
                await RepoQuality.findOneAndUpdate(
                    { userId, repoUrl: normalizedUrl },
                    { ...qualityData, userId },
                    { upsert: true, new: true }
                );
            } catch (dbErr) {
                console.error('[Quality] Failed to save quality record to DB:', dbErr.message);
            }
        }

        return res.json({
            success: true,
            fromCache: false,
            ...qualityData
        });
    } catch (error) {
        if (tempPath) fs.remove(tempPath).catch(() => {});
        next(error);
    }
}

/**
 * Controller: Get User's Quality History
 * GET /api/quality/history
 */
export async function getQualityHistory(req, res, next) {
    try {
        const userId = req.auth?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Authentication required.' });
        }

        const history = await RepoQuality.find({ userId })
            .sort({ updatedAt: -1 })
            .select('repoName repoUrl githubMeta overallScore grade technicalDebtIndex totalFiles sourceFiles analyzedAt updatedAt');

        return res.json({
            success: true,
            history
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Controller: Delete a Quality History Item
 * DELETE /api/quality/history/:id
 */
export async function deleteQualityHistoryItem(req, res, next) {
    try {
        const userId = req.auth?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, error: 'Authentication required.' });
        }

        const { id } = req.params;
        const deleted = await RepoQuality.findOneAndDelete({ _id: id, userId });
        if (!deleted) {
            return res.status(404).json({ success: false, error: 'History item not found.' });
        }

        return res.json({ success: true, message: 'Deleted successfully.' });
    } catch (error) {
        next(error);
    }
}
