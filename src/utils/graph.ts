import type { ActionBlueprintGraph, GraphNode } from '../types/graph';

/**
 * Build a reverse adjacency list: for each node id, the list of node ids
 * that point *into* it. Memoize by passing the graph in once.
 */
function buildReverseAdjacency(
  graph: ActionBlueprintGraph,
): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  for (const node of graph.nodes) adj.set(node.id, []);
  for (const edge of graph.edges) {
    const list = adj.get(edge.target);
    if (list) list.push(edge.source);
  }
  return adj;
}

/**
 * Direct upstream nodes — the ones with edges pointing straight into `nodeId`.
 * These are the forms the spec calls "directly depends on".
 */
export function getDirectAncestors(
  graph: ActionBlueprintGraph,
  nodeId: string,
): GraphNode[] {
  const adj = buildReverseAdjacency(graph);
  const ids = adj.get(nodeId) ?? [];
  return graph.nodes.filter((n) => ids.includes(n.id));
}

/**
 * All upstream nodes reachable by walking edges backwards — the "transitive"
 * dependencies. Excludes the starting node itself.
 *
 * Returned in a stable BFS order so the UI shows ancestors closest-first,
 * which is what users expect ("Form B before Form A" when configuring Form D).
 */
export function getAllAncestors(
  graph: ActionBlueprintGraph,
  nodeId: string,
): GraphNode[] {
  const adj = buildReverseAdjacency(graph);
  const seen = new Set<string>();
  const order: string[] = [];

  const queue: string[] = [...(adj.get(nodeId) ?? [])];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    order.push(id);
    for (const parent of adj.get(id) ?? []) {
      if (!seen.has(parent)) queue.push(parent);
    }
  }

  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  return order
    .map((id) => byId.get(id))
    .filter((n): n is GraphNode => Boolean(n));
}
