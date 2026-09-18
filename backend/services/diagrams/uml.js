import path from 'path';

export function generateUmlDiagram(parsedFiles) {
    const nodes = [];
    const edges = [];
    const entityNames = new Set();

    // 1. Process AST parsed entities (Classes, Interfaces, Components, Functions)
    parsedFiles.forEach((fileData) => {
        fileData.entities?.forEach((entity) => {
            entityNames.add(entity.name);
            const methodsList = entity.methods?.length
                ? entity.methods
                : ['+ constructor()'];

            const propertiesList = entity.properties?.length
                ? entity.properties
                : [];
            
            const marker = entity.type === 'interface'
                ? '<<interface>>'
                : entity.type === 'component'
                    ? '<<component>>'
                    : entity.type === 'class'
                        ? '<<class>>'
                        : '<<service>>';

            nodes.push({
                id: `${fileData.path}:${entity.name}`,
                type: 'uml',
                label: `${marker} ${entity.name}`,
                entityName: entity.name,
                entityType: entity.type || 'class',
                stereotype: marker,
                properties: propertiesList,
                methods: methodsList,
                extends: entity.extends || null,
                implements: entity.implements || [],
                filePath: fileData.path,
                content: fileData.content || null
            });
        });
    });

    // Fallback: If no AST entities were extracted, generate UML file components
    if (nodes.length === 0) {
        parsedFiles.forEach((fileData) => {
            const fileName = path.basename(fileData.path, path.extname(fileData.path));
            const capitalized = fileName.charAt(0).toUpperCase() + fileName.slice(1);
            entityNames.add(capitalized);

            nodes.push({
                id: `${fileData.path}:${capitalized}`,
                type: 'uml',
                label: `<<component>> ${capitalized}`,
                entityName: capitalized,
                entityType: 'component',
                stereotype: '<<component>>',
                properties: ['+ state: object', '+ props: object'],
                methods: ['+ render()', '+ export()'],
                extends: null,
                implements: [],
                filePath: fileData.path,
                content: fileData.content || null
            });
        });
    }

    // 2. Generate inheritance and implementation edges
    parsedFiles.forEach((fileData) => {
        fileData.entities?.forEach((entity) => {
            const source = `${fileData.path}:${entity.name}`;
            const extendsList = Array.isArray(entity.extends) ? entity.extends : (entity.extends ? [entity.extends] : []);
            const implementsList = entity.implements || [];
            const relationships = [...extendsList, ...implementsList].filter((name) => name && entityNames.has(name));

            relationships.forEach((targetName) => {
                const targetFile = parsedFiles.find((file) => file.entities?.some((item) => item.name === targetName));
                if (!targetFile) return;
                const isExtends = extendsList.includes(targetName);
                edges.push({
                    id: `${source}->${targetFile.path}:${targetName}`,
                    source,
                    target: `${targetFile.path}:${targetName}`,
                    label: isExtends ? 'extends' : 'implements',
                    relationship: isExtends ? 'extends' : 'implements',
                    style: {
                        stroke: isExtends ? '#34d399' : '#fbbf24',
                        strokeWidth: isExtends ? 2.5 : 2,
                        strokeDasharray: isExtends ? undefined : '6 4'
                    },
                    animated: false,
                    markerEnd: {
                        type: 'arrowclosed',
                        color: isExtends ? '#34d399' : '#fbbf24'
                    }
                });
            });
        });
    });

    // 3. Fallback edges based on imports if no explicit inheritance edges exist
    if (edges.length === 0 && nodes.length > 1) {
        parsedFiles.forEach((fileData) => {
            const sourceNodes = nodes.filter(n => n.filePath === fileData.path);
            fileData.imports?.forEach((imp) => {
                if (!imp.source.startsWith('.')) return;
                const targetPath = path.normalize(path.join(path.dirname(fileData.path), imp.source));
                const targetNodes = nodes.filter(n => n.filePath.startsWith(targetPath) || targetPath.startsWith(n.filePath.slice(0, -path.extname(n.filePath).length)));

                sourceNodes.forEach(sn => {
                    targetNodes.forEach(tn => {
                        const edgeId = `${sn.id}->${tn.id}`;
                        if (!edges.some(e => e.id === edgeId) && sn.id !== tn.id) {
                            edges.push({
                                id: edgeId,
                                source: sn.id,
                                target: tn.id,
                                label: 'uses',
                                relationship: 'uses',
                                style: {
                                    stroke: 'rgba(148, 163, 184, 0.45)',
                                    strokeWidth: 1.5,
                                    strokeDasharray: '4 4'
                                },
                                animated: false,
                                markerEnd: {
                                    type: 'arrow',
                                    color: 'rgba(148, 163, 184, 0.7)'
                                }
                            });
                        }
                    });
                });
            });
        });
    }

    return { nodes, edges };
}
