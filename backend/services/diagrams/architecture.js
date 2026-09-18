import path from 'path';

function getModuleName(filePath) {
    const cleanPath = filePath.replace(/\\/g, '/');
    const parts = cleanPath.split('/').filter(Boolean);

    if (parts.length === 0) return '(root)';

    const topFolder = parts[0].toLowerCase();
    if (['src', 'lib', 'app', 'packages', 'client', 'server'].includes(topFolder) && parts.length > 2) {
        return `${parts[0]}/${parts[1]}`;
    } else if (parts.length > 1) {
        return parts[0];
    } else {
        return '(root)';
    }
}

function detectLayer(moduleName) {
    const lower = moduleName.toLowerCase();
    if (/component|page|view|ui|frontend|screen|widget|layout/i.test(lower)) {
        return { name: 'UI / Presentation', tier: 1, color: '#c084fc', border: 'border-purple-400/60' };
    }
    if (/controller|route|api|endpoint|handler|middleware/i.test(lower)) {
        return { name: 'API / Controllers', tier: 2, color: '#38bdf8', border: 'border-sky-400/60' };
    }
    if (/service|logic|domain|core|usecase|manager/i.test(lower)) {
        return { name: 'Business Logic', tier: 3, color: '#34d399', border: 'border-emerald-400/60' };
    }
    if (/model|db|schema|entity|store|repository|dao|database/i.test(lower)) {
        return { name: 'Data / Models', tier: 4, color: '#fbbf24', border: 'border-amber-400/60' };
    }
    if (/util|helper|lib|config|common|constant|shared|hook|theme/i.test(lower)) {
        return { name: 'Utilities / Helpers', tier: 5, color: '#94a3b8', border: 'border-slate-400/60' };
    }
    return { name: 'Module / Core', tier: 3, color: '#a855f7', border: 'border-purple-400/60' };
}

export function generateArchitectureDiagram(parsedFiles) {
    const modules = new Map();
    const edgeCounts = new Map();

    parsedFiles.forEach((fileData) => {
        const moduleName = getModuleName(fileData.path);
        if (!modules.has(moduleName)) {
            const layerMeta = detectLayer(moduleName);
            modules.set(moduleName, {
                files: [],
                entities: 0,
                layer: layerMeta.name,
                tier: layerMeta.tier,
                layerColor: layerMeta.color,
                layerBorder: layerMeta.border
            });
        }
        const module = modules.get(moduleName);
        module.files.push({
            path: fileData.path,
            label: path.basename(fileData.path),
            content: fileData.content || null
        });
        module.entities += fileData.entities?.length || 0;
    });

    parsedFiles.forEach((fileData) => {
        const sourceModule = getModuleName(fileData.path);
        fileData.imports?.forEach((imp) => {
            if (!imp.source || !imp.source.startsWith('.')) return;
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
        label: id,
        moduleName: id,
        layer: metadata.layer,
        tier: metadata.tier,
        layerColor: metadata.layerColor,
        layerBorder: metadata.layerBorder,
        fileCount: metadata.files.length,
        entityCount: metadata.entities,
        topFiles: metadata.files.slice(0, 4).map(f => f.label),
        files: metadata.files
    }));

    const edges = [...edgeCounts.entries()].map(([id, count]) => {
        const [source, target] = id.split('->');
        return {
            id,
            source,
            target,
            label: `${count} ${count === 1 ? 'call' : 'calls'}`,
            weight: count,
            animated: true,
            style: {
                stroke: 'rgba(192, 132, 252, 0.65)',
                strokeWidth: Math.min(1.8 + count * 0.4, 4)
            },
            markerEnd: {
                type: 'arrowclosed',
                color: '#c084fc'
            }
        };
    });

    return { nodes, edges };
}
