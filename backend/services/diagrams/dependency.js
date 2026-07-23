import path from 'path';

export function generateDependencyDiagram(parsedFiles) {
    const nodes = [];
    const edges = [];
    const addedNodes = new Set();
    const fileLookup = {};

    const addNode = (id, type = 'file') => {
        if (!addedNodes.has(id)) {
            nodes.push({ id, type, label: path.basename(id) || id });
            addedNodes.add(id);
        }
    };

    parsedFiles.forEach((fileData) => {
        addNode(fileData.path, 'file');
        const extension = path.extname(fileData.path);
        const withoutExtension = fileData.path.slice(0, -extension.length);
        fileLookup[withoutExtension] = fileData.path;
        fileLookup[fileData.path] = fileData.path;
    });

    parsedFiles.forEach((fileData) => {
        fileData.imports.forEach((imp) => {
            let targetId = imp.source;

            if (targetId.startsWith('.')) {
                const directory = path.dirname(fileData.path);
                const resolvedPath = path.normalize(path.join(directory, targetId));
                targetId = fileLookup[resolvedPath] || fileLookup[`${resolvedPath}/index`] || targetId;
            }

            addNode(targetId, targetId.startsWith('.') ? 'unresolved' : fileLookup[targetId] ? 'file' : 'dependency');
            edges.push({
                id: `${fileData.path}->${targetId}`,
                source: fileData.path,
                target: targetId
            });
        });
    });

    return { nodes, edges };
}
