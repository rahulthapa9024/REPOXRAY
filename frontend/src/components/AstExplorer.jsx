import ControlPanel from './ControlPanel';
import GraphView from './GraphView';
import CodeViewer from './CodeViewer';
import RepoOverview from './RepoOverview';
import { useRepositoryAnalysis } from '../hooks/useRepositoryAnalysis';

function AstExplorer({ diagramType = 'dependency' }) {
    const {
        loading,
        analysisData,
        selectedFile,
        fileContent,
        diagrams,
        techStack,
        readme,
        analyzeRepository,
        openFile,
        closeFile
    } = useRepositoryAnalysis();

    const activeDiagram = diagrams[diagramType] || { nodes: [], edges: [] };

    const handleAnalyze = async (repoUrl) => {
        try {
            await analyzeRepository(repoUrl);
        } catch (error) {
            alert(error.message || 'Network error connecting to backend.');
        }
    };

    return (
        <div className="relative min-h-[600px] h-[calc(100vh-5rem)] w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
            <ControlPanel onAnalyze={handleAnalyze} loading={loading} analysisData={analysisData} />
            {selectedFile && <CodeViewer filePath={selectedFile} content={fileContent} onClose={closeFile} />}
            <div className="absolute inset-0 z-[1] h-full w-full pt-20">
                {diagramType === 'overview' ? (
                    <div className="h-full overflow-y-auto p-4 md:p-6 lg:p-8">
                        <RepoOverview analysisData={analysisData} techStack={techStack} readme={readme} />
                    </div>
                ) : (
                    <GraphView rawNodes={activeDiagram.nodes} rawEdges={activeDiagram.edges} onNodeClick={openFile} />
                )}
            </div>
            {analysisData && diagramType !== 'overview' && activeDiagram.nodes.length === 0 && (
                <div className="absolute inset-0 z-[2] flex items-center justify-center p-6 text-center pointer-events-none">
                    <div className="rounded-xl border border-slate-700 bg-slate-900/90 px-6 py-5 shadow-xl backdrop-blur">
                        <p className="font-semibold text-white">No diagram nodes were found</p>
                        <p className="mt-2 max-w-sm text-sm text-slate-400">This repository does not contain enough supported JavaScript or TypeScript metadata for this diagram.</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AstExplorer;
