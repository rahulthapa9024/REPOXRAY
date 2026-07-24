import fs from 'fs-extra';
import path from 'path';

/**
 * Inspects the repository root to determine the technology stack.
 * @param {string} repoPath - The path to the cloned repository root.
 * @returns {Promise<string[]>} - An array of technologies.
 */
export async function parseTechStack(repoPath) {
    const techStack = new Set();
    const packageJsonPath = path.join(repoPath, 'package.json');
    const requirementsTxtPath = path.join(repoPath, 'requirements.txt');
    const pomXmlPath = path.join(repoPath, 'pom.xml');
    const goModPath = path.join(repoPath, 'go.mod');
    const buildGradlePath = path.join(repoPath, 'build.gradle');

    if (await fs.pathExists(packageJsonPath)) {
        techStack.add('JavaScript/Node.js');
        try {
            const packageData = await fs.readJson(packageJsonPath);
            const allDeps = { ...packageData.dependencies, ...packageData.devDependencies };
            
            if (allDeps['react']) techStack.add('React');
            if (allDeps['vue']) techStack.add('Vue');
            if (allDeps['next']) techStack.add('Next.js');
            if (allDeps['express']) techStack.add('Express.js');
            if (allDeps['typescript']) techStack.add('TypeScript');
            if (allDeps['tailwindcss']) techStack.add('Tailwind CSS');
            if (allDeps['vite']) techStack.add('Vite');
            if (allDeps['mongoose']) techStack.add('MongoDB/Mongoose');
        } catch (err) {
            console.error('Error parsing package.json:', err.message);
        }
    }

    if (await fs.pathExists(requirementsTxtPath)) {
        techStack.add('Python');
    }

    if (await fs.pathExists(pomXmlPath) || await fs.pathExists(buildGradlePath)) {
        techStack.add('Java');
        if (await fs.pathExists(pomXmlPath)) techStack.add('Maven');
        if (await fs.pathExists(buildGradlePath)) techStack.add('Gradle');
    }

    if (await fs.pathExists(goModPath)) {
        techStack.add('Go');
    }

    return Array.from(techStack);
}
