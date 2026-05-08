import type { ActionBlueprintGraph } from '../types/graph';

/**
 * Bundled fallback blueprint.
 *
 * Used automatically when the Avantos mock server is unreachable, so the UI
 * is demoable without any external setup. The DAG mirrors the challenge
 * prompt exactly:
 *
 *     A ── B ── D
 *      \─ C ── E
 *
 * Field set per form mirrors the modal screenshot in the brief
 * (completed_at, button, dynamic_*, email, id, multi_select, name, notes).
 *
 * To force the seed even when a mock server is running, set
 * `VITE_USE_SEED=true` in `.env.local`.
 */

const stringField = { type: 'string' as const };

/**
 * Field set chosen to match the screenshot in the challenge brief. Order
 * matters here — JS preserves object-key insertion order, and we render
 * elements in that order so the tree mirrors the brief exactly.
 */
const richFormProperties = {
  completed_at: { ...stringField, title: 'Completed at' },
  button: { type: 'object' as const },
  dynamic_checkbox_group: { type: 'object' as const },
  dynamic_object: { type: 'object' as const },
  email: { ...stringField, title: 'Email' },
  id: { ...stringField, title: 'Id' },
  multi_select: { type: 'object' as const },
  name: { ...stringField, title: 'Name' },
  notes: { ...stringField, title: 'Notes' },
};

const simpleFormProperties = {
  completed_at: { ...stringField, title: 'Completed at' },
  email: { ...stringField, title: 'Email' },
  id: { ...stringField, title: 'Id' },
  name: { ...stringField, title: 'Name' },
  notes: { ...stringField, title: 'Notes' },
};

export const SEED_BLUEPRINT: ActionBlueprintGraph = {
  id: 'bp_seed_456',
  name: 'Sample Onboarding Blueprint',
  description: 'Bundled fallback used when the mock server is unreachable.',
  forms: [
    {
      id: 'form_a',
      name: 'Form A',
      field_schema: { type: 'object', properties: simpleFormProperties },
    },
    {
      id: 'form_b',
      name: 'Form B',
      field_schema: { type: 'object', properties: richFormProperties },
    },
    {
      id: 'form_c',
      name: 'Form C',
      field_schema: { type: 'object', properties: simpleFormProperties },
    },
    {
      id: 'form_d',
      name: 'Form D',
      field_schema: { type: 'object', properties: richFormProperties },
    },
    {
      id: 'form_e',
      name: 'Form E',
      field_schema: { type: 'object', properties: simpleFormProperties },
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
      position: { x: 240, y: -120 },
      data: { id: 'node_b', component_id: 'form_b', name: 'Form B' },
    },
    {
      id: 'node_c',
      type: 'form',
      position: { x: 240, y: 120 },
      data: { id: 'node_c', component_id: 'form_c', name: 'Form C' },
    },
    {
      id: 'node_d',
      type: 'form',
      position: { x: 480, y: -120 },
      data: { id: 'node_d', component_id: 'form_d', name: 'Form D' },
    },
    {
      id: 'node_e',
      type: 'form',
      position: { x: 480, y: 120 },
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
