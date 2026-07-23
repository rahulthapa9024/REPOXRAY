import { generateDependencyDiagram } from './diagrams/dependency.js';

/**
 * Generates diagrams (e.g., Nodes & Edges) from parsed repository data.
 * @param {Array} parsedFiles - The parsed repository data from parser.js.
 * @returns {Promise<{nodes: Array, edges: Array}>} - The generated diagram data.
 */
export async function generateDiagram(parsedFiles) {
    return generateDependencyDiagram(parsedFiles);
}
