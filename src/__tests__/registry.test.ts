import { describe, expect, it } from 'vitest';
import { resolveSources, DEFAULT_PROVIDERS } from '../prefill/registry';
import type { PrefillSourceProvider } from '../types/prefill';
import { makeFixtureGraph } from './fixtures';

describe('prefill registry', () => {
  const graph = makeFixtureGraph();
  const formD = graph.nodes.find((n) => n.id === 'node_d')!;

  it('exposes direct upstream form (Form B) as a source', () => {
    const sources = resolveSources({ graph, targetNode: formD });
    expect(sources.find((s) => s.id === 'form:node_b')).toBeDefined();
  });

  it('exposes transitive upstream form (Form A) as a source', () => {
    const sources = resolveSources({ graph, targetNode: formD });
    expect(sources.find((s) => s.id === 'form:node_a')).toBeDefined();
  });

  it('does NOT expose sibling/downstream nodes (Form C, Form E)', () => {
    const sources = resolveSources({ graph, targetNode: formD });
    expect(sources.find((s) => s.id === 'form:node_c')).toBeUndefined();
    expect(sources.find((s) => s.id === 'form:node_e')).toBeUndefined();
  });

  it('exposes Form B fields including the dynamic ones from the screenshots', () => {
    const sources = resolveSources({ graph, targetNode: formD });
    const formB = sources.find((s) => s.id === 'form:node_b')!;
    const ids = formB.elements.map((e) => e.id);
    expect(ids).toContain('email');
    expect(ids).toContain('dynamic_checkbox_group');
    expect(ids).toContain('dynamic_object');
  });

  it('always exposes global Action and Client Org sources', () => {
    const sources = resolveSources({ graph, targetNode: formD });
    expect(sources.find((s) => s.id === 'global:action')).toBeDefined();
    expect(sources.find((s) => s.id === 'global:client_org')).toBeDefined();
  });

  it('lets a new provider be added without changing existing code', () => {
    const customProvider: PrefillSourceProvider = {
      id: 'workflow-vars',
      getSources: () => [
        {
          id: 'global:workflow',
          label: 'Workflow Variables',
          kind: 'global',
          elements: [{ id: 'run_id', label: 'run_id' }],
        },
      ],
    };

    const sources = resolveSources(
      { graph, targetNode: formD },
      [...DEFAULT_PROVIDERS, customProvider],
    );
    const workflow = sources.find((s) => s.id === 'global:workflow');
    expect(workflow).toBeDefined();
    expect(workflow!.elements[0].id).toBe('run_id');
  });
});
