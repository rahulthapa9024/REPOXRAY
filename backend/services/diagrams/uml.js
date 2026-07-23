export function generateUmlDiagram(parsedFiles) {
    const nodes = [];
    const edges = [];
    const entityNames = new Set();

    parsedFiles.forEach((fileData) => {
        fileData.entities?.forEach((entity) => {
            entityNames.add(entity.name);
            const methods = entity.methods?.length
                ? entity.methods.map((method) => `+ ${method}()`).join('\n')
                : '+ no public methods';
            const marker = entity.type === 'interface'
                ? '<<interface>>'
                : entity.type === 'function'
                    ? '<<component>>'
                    : 'class';

            nodes.push({
                id: `${fileData.path}:${entity.name}`,
                type: 'uml',
                label: `${marker} ${entity.name}\n${methods}`,
                entityName: entity.name
            });
        });
    });

    parsedFiles.forEach((fileData) => {
        fileData.entities?.forEach((entity) => {
            const source = `${fileData.path}:${entity.name}`;
            const relationships = [
                ...(Array.isArray(entity.extends) ? entity.extends : [entity.extends]),
                ...(entity.implements || [])
            ].filter((name) => name && entityNames.has(name));

            relationships.forEach((targetName) => {
                const targetFile = parsedFiles.find((file) => file.entities?.some((item) => item.name === targetName));
                if (!targetFile) return;
                edges.push({
                    id: `${source}->${targetFile.path}:${targetName}`,
                    source,
                    target: `${targetFile.path}:${targetName}`,
                    label: entity.extends === targetName ? 'extends' : 'implements'
                });
            });
        });
    });

    return { nodes, edges };
}
