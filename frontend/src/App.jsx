import React, { useState } from 'react';
import ControlPanel from './components/ControlPanel';
import GraphView from './components/GraphView';
import CodeViewer from './components/CodeViewer';

function App() {
  const [loading, setLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [rawNodes, setRawNodes] = useState([]);
  const [rawEdges, setRawEdges] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState(null);

  const handleAnalyze = async (repoUrl) => {
    setLoading(true);
    setAnalysisData(null);
    try {
      const response = await fetch('http://localhost:3000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repoUrl })
      });
      
      const data = await response.json();
      
      if (data.success && data.diagramData) {
        setAnalysisData({
          repoName: data.repoName,
          totalFiles: data.totalFiles
        });
        setRawNodes(data.diagramData.nodes);
        setRawEdges(data.diagramData.edges);
        setSelectedFile(null); // Reset code viewer on new analysis
      } else {
        alert(data.error || 'Failed to analyze repository');
      }
    } catch (error) {
      console.error(error);
      alert('Network error connecting to backend. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  const handleNodeClick = async (nodeId) => {
    if (!analysisData || !analysisData.clonedTo) return;
    
    setSelectedFile(nodeId);
    setFileContent(null); // Show loading state

    try {
      const response = await fetch('http://localhost:3000/api/file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          repoPath: analysisData.clonedTo, 
          filePath: nodeId 
        })
      });

      const data = await response.json();
      if (data.success) {
        setFileContent(data.content);
      } else {
        setFileContent(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error(error);
      setFileContent('Error fetching file content.');
    }
  };

  return (
    <>
      <ControlPanel 
        onAnalyze={handleAnalyze} 
        loading={loading} 
        analysisData={analysisData} 
      />
      {selectedFile && (
        <CodeViewer 
          filePath={selectedFile} 
          content={fileContent} 
          onClose={() => setSelectedFile(null)} 
        />
      )}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
        <GraphView rawNodes={rawNodes} rawEdges={rawEdges} onNodeClick={handleNodeClick} />
      </div>
    </>
  );
}

export default App;
