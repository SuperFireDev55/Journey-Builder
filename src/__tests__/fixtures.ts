import type { ActionBlueprintGraph } from '../types/graph';

/**
 * Mirrors the DAG in the challenge prompt:
 *
 *     A ── B ── D
 *      \─ C ── E
 *
 * Each form has a small set of fields so traversal tests can assert on
 * concrete element ids.
 */
export function makeFixtureGraph(): ActionBlueprintGraph {
  const stringField = { type: 'string' as const };
  const baseProps = {
    email: stringField,
    name: stringField,
    notes: stringField,
  };

  return {
    id: 'bp_456',
    name: 'Fixture Blueprint',
    forms: [
      {
        id: 'form_a',
        name: 'Form A',
        field_schema: { type: 'object', properties: { ...baseProps } },
      },
      {
        id: 'form_b',
        name: 'Form B',
        field_schema: {
          type: 'object',
          properties: {
            ...baseProps,
            dynamic_checkbox_group: { type: 'object' },
            dynamic_object: { type: 'object' },
          },
        },
      },
      {
        id: 'form_c',
        name: 'Form C',
        field_schema: { type: 'object', properties: { ...baseProps } },
      },
      {
        id: 'form_d',
        name: 'Form D',
        field_schema: {
          type: 'object',
          properties: {
            ...baseProps,
            dynamic_checkbox_group: { type: 'object' },
            dynamic_object: { type: 'object' },
          },
        },
      },
      {
        id: 'form_e',
        name: 'Form E',
        field_schema: { type: 'object', properties: { ...baseProps } },
      },
    ],
    nodes: [
      {
        id: 'node_a',
        type: 'form',
        position: { x: 0, y: 0 },
        data: { id: 'node_a', component_id: 'form_a', name: 'Form A' },
      },
      {
        id: 'node_b',
        type: 'form',
        position: { x: 0, y: 0 },
        data: { id: 'node_b', component_id: 'form_b', name: 'Form B' },
      },
      {
        id: 'node_c',
        type: 'form',
        position: { x: 0, y: 0 },
        data: { id: 'node_c', component_id: 'form_c', name: 'Form C' },
      },
      {
        id: 'node_d',
        type: 'form',
        position: { x: 0, y: 0 },
        data: { id: 'node_d', component_id: 'form_d', name: 'Form D' },
      },
      {
        id: 'node_e',
        type: 'form',
        position: { x: 0, y: 0 },
        data: { id: 'node_e', component_id: 'form_e', name: 'Form E' },
      },
    ],
    edges: [
      { source: 'node_a', target: 'node_b' },
      { source: 'node_a', target: 'node_c' },
      { source: 'node_b', target: 'node_d' },
      { source: 'node_c', target: 'node_e' },
    ],
  };
}
