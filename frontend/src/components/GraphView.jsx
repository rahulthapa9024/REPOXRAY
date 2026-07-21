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
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    // We assume standard dimensions for our custom nodes to guide Dagre
    dagreGraph.setNode(node.id, { width: 200, height: 50 });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    // Shift slightly to center the node around the calculated point
    node.position = {
      x: nodeWithPosition.x - 100,
      y: nodeWithPosition.y - 25,
    };
    return node;
  });

  return { nodes: layoutedNodes, edges };
};

function FitGraphView({ nodes }) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    if (nodes.length > 0) {
      requestAnimationFrame(() => fitView({ padding: 0.2, duration: 300 }));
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
      data: { label: n.label, nodeType: n.type },
      position: { x: 0, y: 0 } // temporary position
    }));

    // Format edges
    const formattedEdges = rawEdges.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: true,
      style: { stroke: 'rgba(255,255,255,0.3)', strokeWidth: 1.5 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: 'rgba(255,255,255,0.3)',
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
            onNodeClick(node.id);
          }
        }}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.1}
        maxZoom={1.5}
        onInit={(instance) => {
          if (nodes.length > 0) {
            instance.fitView({ padding: 0.2 });
          }
        }}
        attributionPosition="bottom-right"
        style={{ width: '100%', height: '100%' }}
      >
        <FitGraphView nodes={nodes} />
        <Background color="rgba(255,255,255,0.05)" gap={20} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
