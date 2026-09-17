import { useEffect } from 'react';
import ReactFlow, { Background, Controls, MarkerType, useNodesState, useEdgesState, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import CustomNode from './CustomNode';

const nodeTypes = {
  custom: CustomNode,
};

// Layout configuration using Dagre
const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const getLayoutedElements = (nodes, edges, direction = 'TB') => {
  dagreGraph.setGraph({ rankdir: direction, nodesep: 60, ranksep: 90 });

  nodes.forEach((node) => {
    // Standard dimensions for custom nodes in Dagre layout
    dagreGraph.setNode(node.id, { width: 240, height: 60 });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    node.position = {
      x: nodeWithPosition.x - 120,
      y: nodeWithPosition.y - 30,
    };
    return node;
  });

  return { nodes: layoutedNodes, edges };
};

function FitGraphView({ nodes }) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    if (nodes.length > 0) {
      requestAnimationFrame(() => {
        fitView({ padding: 0.15, minZoom: 0.85, duration: 400 });
      });
    }
  }, [fitView, nodes]);

  return null;
}

export default function GraphView({ rawNodes, rawEdges, onNodeClick }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // When raw data comes from backend, process it through Dagre for auto-layout
  useEffect(() => {
    if (rawNodes.length === 0) {
      setNodes([]);
      setEdges([]);
      return;
    }

    // Format nodes for React Flow + Custom Node type
    const formattedNodes = rawNodes.map(n => ({
      id: n.id,
      type: 'custom',
      data: { label: n.label, nodeType: n.type, content: n.content, rawNode: n },
      position: { x: 0, y: 0 }
    }));

    // Format edges
    const formattedEdges = rawEdges.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: true,
      style: { stroke: 'rgba(34, 211, 238, 0.4)', strokeWidth: 2 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: 'rgba(34, 211, 238, 0.7)',
      },
    }));

    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      formattedNodes,
      formattedEdges,
      'TB' // Top to Bottom
    );

    setNodes([...layoutedNodes]);
    setEdges([...layoutedEdges]);

  }, [rawNodes, rawEdges, setNodes, setEdges]);

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => {
          if (onNodeClick && node.data.nodeType === 'file') {
            onNodeClick(node.id, node.data);
          }
        }}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15, minZoom: 0.85 }}
        minZoom={0.05}
        maxZoom={2.5}
        onInit={(instance) => {
          if (nodes.length > 0) {
            instance.fitView({ padding: 0.15, minZoom: 0.85 });
          }
        }}
        attributionPosition="bottom-right"
        style={{ width: '100%', height: '100%' }}
      >
        <FitGraphView nodes={nodes} />
        <Background color="rgba(255,255,255,0.06)" gap={24} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
