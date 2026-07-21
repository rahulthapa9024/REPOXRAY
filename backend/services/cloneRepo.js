import os from 'os';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import simpleGit from 'simple-git';
import fs from 'fs-extra';

/**
 * Clones a GitHub repository into a unique temporary directory.
 * @param {string} repoUrl - The URL of the GitHub repository to clone.
 * @returns {Promise<{tempPath: string, repoName: string}>}
 */
export async function cloneRepo(repoUrl) {
    // Extract the repository name from the URL
    // e.g., "https://github.com/facebook/react.git" -> "react"
    const urlParts = repoUrl.split('/');
    let repoName = urlParts[urlParts.length - 1];
    
    // Remove .git extension if present
    if (repoName.endsWith('.git')) {
        repoName = repoName.slice(0, -4);
    }

    // Generate a unique UUID for the temporary directory
    const uniqueId = uuidv4();
    
    // Create a unique temporary directory path using Node's os.tmpdir()
    // Example: /tmp/repoxray-xxxxx
    const tempPath = path.join(os.tmpdir(), `repoxray-${uniqueId}`);

    // Ensure the directory exists
    await fs.ensureDir(tempPath);

    // Initialize simple-git
    const git = simpleGit();

    try {
        // Clone the repository into the temporary directory
        await git.clone(repoUrl, tempPath);
        
        return {
            tempPath,
            repoName
        };
    } catch (error) {
        // If cloning fails, clean up the created directory to prevent zombie folders
        await fs.remove(tempPath).catch(() => {});
        throw new Error(`Failed to clone repository: ${error.message}`);
    }
}
