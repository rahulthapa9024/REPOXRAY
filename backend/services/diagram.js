import path from 'path';

/**
 * Generates diagrams (e.g., Nodes & Edges) from parsed repository data.
 * @param {Array} parsedFiles - The parsed repository data from parser.js.
 * @returns {Promise<{nodes: Array, edges: Array}>} - The generated diagram data.
 */
export async function generateDiagram(parsedFiles) {
    const nodes = [];
    const edges = [];
    const addedNodes = new Set();
    
    // Helper to safely add unique nodes
    const addNode = (id, type = 'file') => {
        if (!addedNodes.has(id)) {
            nodes.push({ id, type, label: path.basename(id) || id });
            addedNodes.add(id);
        }
    };

    // Create a lookup for local files ignoring extensions 
    // (e.g., to map 'src/utils' to 'src/utils.js')
    const fileLookup = {};
    parsedFiles.forEach(fileData => {
        addNode(fileData.path, 'file');
        
        // Register path without extension
        const ext = path.extname(fileData.path);
        const withoutExt = fileData.path.slice(0, -ext.length);
        fileLookup[withoutExt] = fileData.path;
        fileLookup[fileData.path] = fileData.path; // Register full path too
    });

    // Process imports to create edges
    parsedFiles.forEach(fileData => {
        fileData.imports.forEach(imp => {
            let targetId = imp.source;
            
            // Attempt to resolve relative paths to actual parsed files
            if (targetId.startsWith('.')) {
                const dir = path.dirname(fileData.path);
                const resolvedPath = path.normalize(path.join(dir, targetId));
                
                if (fileLookup[resolvedPath]) {
                    targetId = fileLookup[resolvedPath];
                } else if (fileLookup[`${resolvedPath}/index`]) { 
                    targetId = fileLookup[`${resolvedPath}/index`];
                }
            }
            
            // Add target node if it doesn't exist yet (e.g., external npm dependency)
            if (!addedNodes.has(targetId)) {
                addNode(targetId, targetId.startsWith('.') ? 'unresolved' : 'dependency');
            }
            
            // Create the directional edge from the file to its imported dependency
            edges.push({
                id: `${fileData.path}->${targetId}`,
                source: fileData.path,
                target: targetId
            });
        });
    });

    return { nodes, edges };
}
