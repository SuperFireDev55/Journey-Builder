/**
 * Type definitions for the action-blueprint-graph-get API response.
 *
 * Shape derived from Avantos's mock server. We only model the fields we
 * actually consume; unknown fields are kept loose with `Record<string, unknown>`
 * so the UI doesn't break if the server adds fields.
 */

export interface FormFieldSchema {
  /** JSON-Schema-style type, e.g. "string" | "object" | "boolean" */
  type: string;
  title?: string;
  /** Present on enum/select-style fields */
  enum?: string[];
  /** Present on object fields */
  properties?: Record<string, FormFieldSchema>;
  [key: string]: unknown;
}

export interface FormDefinition {
  id: string;
  name: string;
  description?: string;
  field_schema: {
    type: 'object';
    properties: Record<string, FormFieldSchema>;
    required?: string[];
  };
  ui_schema?: Record<string, unknown>;
}

export interface NodeData {
  id: string;
  /** References a FormDefinition.id */
  component_id: string;
  component_key?: string;
  component_type?: string;
  name: string;
  /**
   * The currently configured prefill mapping for this node, keyed by the
   * destination field name on this node's form.
   *
   * NOTE: The mock server returns this field empty / pre-populated depending
   * on the seed. We treat it as the *initial* state and own subsequent edits
   * locally. We do NOT POST changes back — there's no endpoint for it.
   */
  prerequisites?: string[];
  input_mapping?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface GraphNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: NodeData;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface ActionBlueprintGraph {
  $schema?: string;
  id: string;
  tenant_id?: string;
  name: string;
  description?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  forms: FormDefinition[];
}
