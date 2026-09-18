import path from 'path';
import fs from 'fs-extra';
import { cloneRepo } from '../services/cloneRepo.js';
import { parseRepository } from '../services/parser.js';
import { askGemini } from '../services/gemini.js';

function isValidGitHubUrl(url) {
    const githubUrlRegex = /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/i;
    return githubUrlRegex.test(url);
}

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage']);

/**
 * Recursively collect all relative file paths (excluding ignored dirs).
 */
async function collectFilePaths(dirPath, basePath, paths = []) {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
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
 * Heuristic quality checks — fast, no AI needed.
 */
async function runHeuristicChecks(tempPath, parsedFiles, allPaths) {
    const results = [];

    // 1. Folder structure check
    const topLevelDirs = new Set();
    for (const p of allPaths) {
        const parts = p.split(path.sep);
        if (parts.length > 1) topLevelDirs.add(parts[0]);
    }
    const knownStructureFolders = ['src', 'lib', 'components', 'pages', 'routes', 'controllers', 'services', 'models', 'utils', 'helpers', 'hooks', 'tests', 'test', '__tests__'];
    const goodFolders = [...topLevelDirs].filter(d => knownStructureFolders.includes(d.toLowerCase()));
    const folderScore = Math.min(100, goodFolders.length * 15 + (topLevelDirs.size > 0 ? 10 : 0));
    results.push({
        criterion: 'Folder Structure',
        score: folderScore,
        maxScore: 100,
        details: topLevelDirs.size > 0
            ? `Found ${topLevelDirs.size} top-level directories. Recognized patterns: ${goodFolders.length > 0 ? goodFolders.join(', ') : 'none'}.`
            : 'No subdirectories found — all files at root level.',
        items: [...topLevelDirs].map(d => ({
            label: d,
            ok: goodFolders.includes(d.toLowerCase()),
            note: goodFolders.includes(d.toLowerCase()) ? 'Recognized folder pattern' : 'Non-standard folder'
        }))
    });

    // 2. README check
    const readmeExists = allPaths.some(p => /readme\.md/i.test(path.basename(p)));
    results.push({
        criterion: 'Documentation (README)',
        score: readmeExists ? 100 : 0,
        maxScore: 100,
        details: readmeExists ? 'README.md found in repository root.' : 'No README.md found. Consider adding documentation.',
        items: [{ label: 'README.md', ok: readmeExists, note: readmeExists ? 'Present' : 'Missing' }]
    });

    // 3. File naming conventions
    const sourceFiles = allPaths.filter(p => ['.js', '.jsx', '.ts', '.tsx'].includes(path.extname(p)));
    const camelOrKebab = sourceFiles.filter(p => /^[a-z][a-zA-Z0-9]*(\.[jt]sx?)?$|^[a-z][a-z0-9-]*(\.[jt]sx?)?$/.test(path.basename(p)));
    const namingScore = sourceFiles.length > 0 ? Math.round((camelOrKebab.length / sourceFiles.length) * 100) : 80;
    results.push({
        criterion: 'File Naming Conventions',
        score: namingScore,
        maxScore: 100,
        details: `${camelOrKebab.length}/${sourceFiles.length} source files follow camelCase or kebab-case naming.`,
        items: sourceFiles.slice(0, 10).map(p => ({
            label: path.basename(p),
            ok: /^[a-z][a-zA-Z0-9]*(\.[jt]sx?)?$|^[a-z][a-z0-9-]*(\.[jt]sx?)?$/.test(path.basename(p)),
            note: path.basename(p)
        }))
    });

    // 4. Test coverage signal
    const testFiles = allPaths.filter(p => /\.(test|spec)\.[jt]sx?$/.test(p) || p.includes('__tests__') || p.includes('/tests/') || p.includes('/test/'));
    const testRatio = sourceFiles.length > 0 ? testFiles.length / sourceFiles.length : 0;
    const testScore = Math.min(100, Math.round(testRatio * 300));
    results.push({
        criterion: 'Test Coverage Signal',
        score: testScore,
        maxScore: 100,
        details: `Found ${testFiles.length} test file(s) across ${sourceFiles.length} source files (${Math.round(testRatio * 100)}% coverage signal).`,
        items: testFiles.slice(0, 8).map(f => ({ label: path.basename(f), ok: true, note: 'Test file' }))
    });

    // 5. Dependency management
    const hasPackageJson = await fs.pathExists(path.join(tempPath, 'package.json'));
    const hasLockFile = allPaths.some(p => ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'].includes(path.basename(p)));
    const depScore = (hasPackageJson ? 60 : 0) + (hasLockFile ? 40 : 0);
    results.push({
        criterion: 'Dependency Management',
        score: depScore,
        maxScore: 100,
        details: `package.json: ${hasPackageJson ? '✓' : '✗'}, Lock file: ${hasLockFile ? '✓' : '✗'}`,
        items: [
            { label: 'package.json', ok: hasPackageJson, note: hasPackageJson ? 'Present' : 'Missing' },
            { label: 'Lock file', ok: hasLockFile, note: hasLockFile ? 'Present' : 'Missing' }
        ]
    });

    // 6. Code modularity (avg file size)
    const fileSizes = parsedFiles.map(f => (f.content || '').split('\n').length);
    const avgLines = fileSizes.length > 0 ? fileSizes.reduce((a, b) => a + b, 0) / fileSizes.length : 0;
    const largeFiles = parsedFiles.filter(f => (f.content || '').split('\n').length > 300);
    const modularityScore = Math.max(0, Math.min(100, 100 - largeFiles.length * 10));
    results.push({
        criterion: 'Code Modularity',
        score: modularityScore,
        maxScore: 100,
        details: `Average file size: ${Math.round(avgLines)} lines. ${largeFiles.length} file(s) exceed 300 lines — consider splitting.`,
        items: largeFiles.slice(0, 6).map(f => ({
            label: path.basename(f.path),
            ok: false,
            note: `${(f.content || '').split('\n').length} lines`
        }))
    });

    // 7. .gitignore / environment hygiene
    const hasGitignore = await fs.pathExists(path.join(tempPath, '.gitignore'));
    const hasEnvExample = allPaths.some(p => p.includes('.env.example') || p.includes('.env.sample'));
    const hasEnvActual = allPaths.some(p => path.basename(p) === '.env');
    const hygieneScore = (hasGitignore ? 50 : 0) + (hasEnvExample ? 30 : 0) + (hasEnvActual ? -30 : 20);
    results.push({
        criterion: 'Environment & Security Hygiene',
        score: Math.max(0, Math.min(100, hygieneScore + 30)),
        maxScore: 100,
        details: `.gitignore: ${hasGitignore ? '✓' : '✗'}, .env.example: ${hasEnvExample ? '✓' : '✗'}, .env committed: ${hasEnvActual ? '⚠ WARNING' : '✓ clean'}`,
        items: [
            { label: '.gitignore', ok: hasGitignore, note: hasGitignore ? 'Present' : 'Missing' },
            { label: '.env.example', ok: hasEnvExample, note: hasEnvExample ? 'Good practice' : 'Not found' },
            { label: '.env in repo', ok: !hasEnvActual, note: hasEnvActual ? '⚠ Secrets may be exposed!' : 'Not committed ✓' }
        ]
    });

    return results;
}

export async function analyzeCodeQuality(req, res, next) {
    try {
        const { repoUrl } = req.body;

        if (!repoUrl) return res.status(400).json({ success: false, error: 'repoUrl is required.' });
        if (!isValidGitHubUrl(repoUrl)) return res.status(400).json({ success: false, error: 'Invalid GitHub repository URL.' });

        // 1. Clone & parse
        const { tempPath, repoName } = await cloneRepo(repoUrl);
        const [parsedFiles, allPaths] = await Promise.all([
            parseRepository(tempPath),
            collectFilePaths(tempPath, tempPath)
        ]);

        // 2. Run heuristic checks
        const heuristicResults = await runHeuristicChecks(tempPath, parsedFiles, allPaths);

        // 3. Prepare a concise summary for Gemini AI
        const topDirs = [...new Set(allPaths.map(p => p.split(path.sep)[0]))].slice(0, 15);
        const sampleFiles = allPaths.slice(0, 30);
        const entityCount = parsedFiles.reduce((a, f) => a + (f.entities?.length || 0), 0);

        const prompt = `You are an expert software architect reviewing a GitHub repository for code quality.

Repository: ${repoName}
Total files: ${allPaths.length}
JavaScript/TypeScript source files: ${parsedFiles.length}
Entities (classes/functions/interfaces): ${entityCount}
Top-level directories: ${topDirs.join(', ') || 'none'}
Sample file paths:
${sampleFiles.map(p => `  - ${p}`).join('\n')}

Based on the above structure, provide an AI code quality review with the following JSON structure:
{
  "overallInsight": "2-3 sentence executive summary of code quality",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "architectureScore": <number 0-100>,
  "maintainabilityScore": <number 0-100>,
  "scalabilityScore": <number 0-100>,
  "architectureNote": "one sentence about architecture",
  "maintainabilityNote": "one sentence about maintainability",
  "scalabilityNote": "one sentence about scalability"
}

Be specific to this repository's actual structure. Return ONLY valid JSON.`;

        let aiReview = null;
        try {
            const aiText = await askGemini(prompt, { maxOutputTokens: 1024, temperature: 0.3, jsonMode: true, maxRetries: 2 });
            // Strip markdown code fences if present
            const cleaned = aiText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
            aiReview = JSON.parse(cleaned);
        } catch (aiErr) {
            console.warn('[Quality] Gemini AI review failed, proceeding without it:', aiErr.message);
        }

        // 4. Compute overall score from heuristics
        const overallScore = Math.round(heuristicResults.reduce((sum, r) => sum + r.score, 0) / heuristicResults.length);

        return res.json({
            success: true,
            repoName,
            overallScore,
            heuristicResults,
            aiReview,
            totalFiles: allPaths.length,
            sourceFiles: parsedFiles.length
        });
    } catch (error) {
        next(error);
    }
}
