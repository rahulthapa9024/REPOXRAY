import path from 'path';
import fs from 'fs-extra';
import os from 'os';

export async function readFile(req, res, next) {
    try {
        const { repoPath, filePath } = req.body;

        if (!repoPath || !filePath) {
            return res.status(400).json({
                success: false,
                error: 'repoPath and filePath are required.'
            });
        }

        if (!repoPath.startsWith(os.tmpdir())) {
            return res.status(403).json({
                success: false,
                error: 'Access denied: Invalid repository path.'
            });
        }

        const normalizedFilePath = path.normalize(filePath).replace(/^(\.\.(\/|\\|$))+/, '');
        const absoluteFilePath = path.join(repoPath, normalizedFilePath);

        if (!absoluteFilePath.startsWith(repoPath)) {
            return res.status(403).json({
                success: false,
                error: 'Access denied: Invalid file path.'
            });
        }

        if (!await fs.pathExists(absoluteFilePath)) {
            return res.status(404).json({
                success: false,
                error: 'File not found.'
            });
        }

        const content = await fs.readFile(absoluteFilePath, 'utf-8');

        return res.json({
            success: true,
            content
        });
    } catch (error) {
        next(error);
    }
}
