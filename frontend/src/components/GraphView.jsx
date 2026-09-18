import { useEffect } from 'react';
import ReactFlow, { Background, Controls, MarkerType, useNodesState, useEdgesState, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import CustomNode from './CustomNode';

const nodeTypes = {
  custom: CustomNode,
};

const getLayoutedElements = (nodes, edges, diagramType = 'dependency', direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  let nodeWidth = 240;
  let nodeHeight = 60;
  let nodesep = 60;
  let ranksep = 90;

  if (diagramType === 'architecture') {
    nodeWidth = 290;
    nodeHeight = 160;
    nodesep = 80;
    ranksep = 110;
  } else if (diagramType === 'uml') {
    nodeWidth = 280;
    nodeHeight = 175;
    nodesep = 80;
    ranksep = 110;
  }

  dagreGraph.setGraph({ rankdir: direction, nodesep, ranksep });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    node.position = {
      x: nodeWithPosition ? nodeWithPosition.x - nodeWidth / 2 : 0,
      y: nodeWithPosition ? nodeWithPosition.y - nodeHeight / 2 : 0,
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

export default function GraphView({
  rawNodes = [],
  rawEdges = [],
  onNodeClick,
  diagramType = 'dependency',
  layoutDirection = 'TB'
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // When raw data comes from backend, process it through Dagre for auto-layout
  useEffect(() => {
    if (!rawNodes || rawNodes.length === 0) {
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

    // Format edges according to diagram type
    let formattedEdges = [];

    if (diagramType === 'architecture') {
      formattedEdges = rawEdges.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: true,
        label: e.label || '',
        labelStyle: { fill: '#d8b4fe', fontWeight: 600, fontSize: 10, fontFamily: 'monospace' },
        labelBgStyle: { fill: '#190a28', fillOpacity: 0.9, stroke: '#a855f7', strokeWidth: 1 },
        labelBgPadding: [4, 6],
        labelBgBorderRadius: 6,
        style: e.style || { stroke: 'rgba(192, 132, 252, 0.7)', strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#c084fc',
        },
      }));
    } else if (diagramType === 'uml') {
      formattedEdges = rawEdges.map(e => {
        const isExtends = e.relationship === 'extends' || e.label === 'extends';
        const isImplements = e.relationship === 'implements' || e.label === 'implements';

        let strokeColor = 'rgba(148, 163, 184, 0.55)';
        let labelFill = '#94a3b8';
        let labelBgStroke = 'rgba(148, 163, 184, 0.3)';
        let labelBgFill = '#0f172a';
        let strokeDasharray = '4 4';
        let markerColor = 'rgba(148, 163, 184, 0.7)';
        let markerType = MarkerType.Arrow;

        if (isExtends) {
          strokeColor = '#34d399';
          labelFill = '#6ee7b7';
          labelBgStroke = '#34d399';
          labelBgFill = '#064e3b';
          strokeDasharray = undefined;
          markerColor = '#34d399';
          markerType = MarkerType.ArrowClosed;
        } else if (isImplements) {
          strokeColor = '#fbbf24';
          labelFill = '#fde68a';
          labelBgStroke = '#fbbf24';
          labelBgFill = '#78350f';
          strokeDasharray = '6 4';
          markerColor = '#fbbf24';
          markerType = MarkerType.ArrowClosed;
        }

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          animated: false,
          label: e.label || '',
          labelStyle: { fill: labelFill, fontWeight: 700, fontSize: 10, fontFamily: 'monospace' },
          labelBgStyle: { fill: labelBgFill, fillOpacity: 0.92, stroke: labelBgStroke, strokeWidth: 1 },
          labelBgPadding: [3, 6],
          labelBgBorderRadius: 4,
          style: { stroke: strokeColor, strokeWidth: isExtends ? 2.5 : 1.8, strokeDasharray },
          markerEnd: {
            type: markerType,
            color: markerColor,
          },
        };
      });
    } else {
      // ── DEPENDENCY GRAPH (DEFAULT - PRESERVED 100% UNCHANGED) ──
      formattedEdges = rawEdges.map(e => ({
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
    }

    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      formattedNodes,
      formattedEdges,
      diagramType,
      layoutDirection
    );

    setNodes([...layoutedNodes]);
    setEdges([...layoutedEdges]);

  }, [rawNodes, rawEdges, diagramType, layoutDirection, setNodes, setEdges]);

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => {
          if (onNodeClick) {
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
