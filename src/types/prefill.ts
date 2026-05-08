/**
 * Prefill domain model.
 *
 * The whole point of this challenge: a node's form can be prefilled from
 * many different *kinds* of data — upstream form fields (direct or transitive),
 * global properties (Action / Client Org), and presumably more in the future.
 *
 * We model that as a small set of polymorphic types:
 *
 *   PrefillSource          — a *category* of data (e.g. "Form A", "Action Properties").
 *                            Knows how to enumerate its available DataElements.
 *   DataElement            — a single, selectable piece of data inside a source.
 *   PrefillMapping         — what the user picked for one destination field.
 *
 * Adding a new source = implement PrefillSourceProvider and register it.
 * No changes anywhere else.
 */

import type { ActionBlueprintGraph, GraphNode } from './graph';

/** A single addressable piece of data the user can map *from*. */
export interface DataElement {
  /** Stable id, unique within its source. e.g. "email" or "client_org.name". */
  id: string;
  /** What the user sees in the tree. */
  label: string;
  /** Optional type hint for future filtering by destination field type. */
  valueType?: string;
}

/** A logical grouping of DataElements shown as a top-level row in the modal. */
export interface PrefillSource {
  /** Stable id used inside PrefillMapping. e.g. "form:form_a" or "global:action". */
  id: string;
  /** Display label, e.g. "Form A" or "Action Properties". */
  label: string;
  /** Coarse kind — drives icon / grouping in the UI if we want it later. */
  kind: 'upstream-form' | 'global';
  /** The selectable elements under this source. */
  elements: DataElement[];
}

/** What gets stored when a user maps a destination field to a source element. */
export interface PrefillMapping {
  sourceId: string;
  elementId: string;
  /** Cached labels so the chip stays readable even if the source disappears. */
  sourceLabel: string;
  elementLabel: string;
}

/**
 * Context handed to every provider when we ask it for sources.
 *
 * Providers get the full graph + the node we're configuring so they can do
 * graph traversal (upstream forms) or just ignore it (globals).
 */
export interface PrefillSourceContext {
  graph: ActionBlueprintGraph;
  /** The node whose form we are configuring prefill for. */
  targetNode: GraphNode;
}

/**
 * Pluggable provider. Each provider returns zero-or-more sources.
 *
 * Why an array and not a single source? Because the upstream-forms provider
 * naturally produces *many* sources (one per ancestor form), while globals
 * tend to produce a fixed handful. Letting providers return arrays keeps
 * registration symmetric.
 */
export interface PrefillSourceProvider {
  /** Stable id for debugging / overriding. */
  id: string;
  getSources(ctx: PrefillSourceContext): PrefillSource[];
}
