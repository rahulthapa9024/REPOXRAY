import path from 'path';
import fs from 'fs-extra';
import { cloneRepo } from '../services/cloneRepo.js';
import { parseRepository } from '../services/parser.js';
import { generateDependencyDiagram } from '../services/diagrams/dependency.js';
import { generateArchitectureDiagram } from '../services/diagrams/architecture.js';
import { generateUmlDiagram } from '../services/diagrams/uml.js';
import { parseTechStack } from '../services/techStackParser.js';

const IGNORED_DIRS = new Set([
    'node_modules',
    '.git',
    'dist',
    'build',
    '.next',
    'coverage'
]);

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

function isValidGitHubUrl(url) {
    const githubUrlRegex = /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/i;
    return githubUrlRegex.test(url);
}

export async function analyzeRepository(req, res, next) {
    try {
        const { repoUrl } = req.body;

        if (!repoUrl) {
            return res.status(400).json({ success: false, error: 'repoUrl is required.' });
        }

        if (!isValidGitHubUrl(repoUrl)) {
            return res.status(400).json({ success: false, error: 'Invalid GitHub repository URL.' });
        }

        const { tempPath, repoName } = await cloneRepo(repoUrl);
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

        return res.json({
            success: true,
            repoName,
            clonedTo: tempPath,
            totalFiles,
            diagramData: diagrams.dependency,
            diagrams,
            techStack,
            readme
        });
    } catch (error) {
        next(error);
    }
}
