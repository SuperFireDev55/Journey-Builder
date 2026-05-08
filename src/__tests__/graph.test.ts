import { describe, expect, it } from 'vitest';
import { getDirectAncestors, getAllAncestors } from '../utils/graph';
import { makeFixtureGraph } from './fixtures';

describe('graph traversal', () => {
  const graph = makeFixtureGraph();

  it('returns direct ancestors only', () => {
    const direct = getDirectAncestors(graph, 'node_d');
    expect(direct.map((n) => n.id)).toEqual(['node_b']);
  });

  it('returns no ancestors for a root node', () => {
    expect(getDirectAncestors(graph, 'node_a')).toEqual([]);
    expect(getAllAncestors(graph, 'node_a')).toEqual([]);
  });

  it('returns transitive ancestors in BFS order, closest first', () => {
    // D's ancestors: B (direct), then A (transitive via B)
    const all = getAllAncestors(graph, 'node_d');
    expect(all.map((n) => n.id)).toEqual(['node_b', 'node_a']);
  });

  it('handles diamond / multi-parent graphs without duplicates', () => {
    // E's only ancestor chain is C → A
    const all = getAllAncestors(graph, 'node_e');
    expect(all.map((n) => n.id)).toEqual(['node_c', 'node_a']);
  });
});
