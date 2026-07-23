import path from 'path';

function getModuleName(filePath) {
    const parts = filePath.split(path.sep);
    return parts.length > 1 ? parts[0] : 'root';
}

export function generateArchitectureDiagram(parsedFiles) {
    const modules = new Map();
    const edgeCounts = new Map();

    parsedFiles.forEach((fileData) => {
        const moduleName = getModuleName(fileData.path);
        if (!modules.has(moduleName)) {
            modules.set(moduleName, { files: 0, entities: 0 });
        }
        const module = modules.get(moduleName);
        module.files++;
        module.entities += fileData.entities?.length || 0;
    });

    parsedFiles.forEach((fileData) => {
        const sourceModule = getModuleName(fileData.path);
        fileData.imports.forEach((imp) => {
            if (!imp.source.startsWith('.')) return;
            const targetPath = path.normalize(path.join(path.dirname(fileData.path), imp.source));
            const targetModule = getModuleName(targetPath);
            if (sourceModule === targetModule || !modules.has(targetModule)) return;

            const edgeId = `${sourceModule}->${targetModule}`;
            edgeCounts.set(edgeId, (edgeCounts.get(edgeId) || 0) + 1);
        });
    });

    const nodes = [...modules.entries()].map(([id, metadata]) => ({
        id,
        type: 'architecture',
        label: `${id}\n${metadata.files} files · ${metadata.entities} entities`
    }));
    const edges = [...edgeCounts.entries()].map(([id, count]) => {
        const [source, target] = id.split('->');
        return { id, source, target, label: `${count} imports` };
    });

    return { nodes, edges };
}
