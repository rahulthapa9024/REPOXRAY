import { useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function useRepositoryAnalysis() {
    const [loading, setLoading] = useState(false);
    const [analysisData, setAnalysisData] = useState(null);
    const [rawNodes, setRawNodes] = useState([]);
    const [rawEdges, setRawEdges] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [fileContent, setFileContent] = useState(null);
    const [techStack, setTechStack] = useState([]);
    const [readme, setReadme] = useState(null);
    const [diagrams, setDiagrams] = useState({ dependency: { nodes: [], edges: [] }, architecture: { nodes: [], edges: [] }, uml: { nodes: [], edges: [] } });

    const analyzeRepository = async (repoUrl) => {
        setLoading(true);
        setAnalysisData(null);

        try {
            const response = await fetch(`${apiUrl}/api/analyze`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ repoUrl })
            });
            const data = await response.json();

            if (!data.success || !data.diagramData) {
                throw new Error(data.error || 'Failed to analyze repository');
            }

            setAnalysisData({
                repoName: data.repoName,
                totalFiles: data.totalFiles,
                clonedTo: data.clonedTo
            });
            setTechStack(data.techStack || []);
            setReadme(data.readme || null);
            setRawNodes(data.diagramData.nodes);
            setRawEdges(data.diagramData.edges);
            setDiagrams(data.diagrams || { dependency: data.diagramData, architecture: { nodes: [], edges: [] }, uml: { nodes: [], edges: [] } });
            setSelectedFile(null);
        } finally {
            setLoading(false);
        }
    };

    const openFile = async (nodeId) => {
        if (!analysisData?.clonedTo) return;

        setSelectedFile(nodeId);
        setFileContent(null);

        try {
            const response = await fetch(`${apiUrl}/api/file`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ repoPath: analysisData.clonedTo, filePath: nodeId })
            });
            const data = await response.json();
            setFileContent(data.success ? data.content : `Error: ${data.error}`);
        } catch {
            setFileContent('Error fetching file content.');
        }
    };

    return {
        loading,
        analysisData,
        diagrams,
        rawNodes,
        rawEdges,
        selectedFile,
        fileContent,
        techStack,
        readme,
        analyzeRepository,
        openFile,
        closeFile: () => setSelectedFile(null)
    };
}
