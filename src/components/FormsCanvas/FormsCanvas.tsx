import { useMemo, useCallback } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  type Edge,
  type Node,
  type NodeMouseHandler,
} from 'reactflow';
import 'reactflow/dist/style.css';
import type { ActionBlueprintGraph, GraphNode } from '../../types/graph';
import { FormNode, type FormNodeData } from './FormNode';

interface Props {
  graph: ActionBlueprintGraph;
  selectedNodeId: string | null;
  onSelect: (node: GraphNode) => void;
}

const nodeTypes = { form: FormNode };

/**
 * Node-based DAG canvas that mirrors the brief's hero screenshot.
 *
 * The brief calls this "the node-based UI"; clicking a node opens the prefill
 * editor for that form (same flow as the list view used to give us).
 */
export function FormsCanvas({ graph, selectedNodeId, onSelect }: Props) {
  const nodesById = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, n])),
    [graph.nodes],
  );

  const flowNodes: Node<FormNodeData>[] = useMemo(
    () =>
      graph.nodes.map((n) => ({
        id: n.id,
        type: 'form',
        position: n.position,
        data: { name: n.data.name, selected: n.id === selectedNodeId },
        selected: n.id === selectedNodeId,
        // Disable user-driven movement — layout is API-driven.
        draggable: false,
        connectable: false,
      })),
    [graph.nodes, selectedNodeId],
  );

  const flowEdges: Edge[] = useMemo(
    () =>
      graph.edges.map((e, i) => ({
        id: `e_${i}_${e.source}_${e.target}`,
        source: e.source,
        target: e.target,
        type: 'smoothstep',
        animated: false,
      })),
    [graph.edges],
  );

  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      const original = nodesById.get(node.id);
      if (original) onSelect(original);
    },
    [nodesById, onSelect],
  );

  return (
    <div className="forms-canvas">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodeClick={handleNodeClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
