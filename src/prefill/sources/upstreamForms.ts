import type {
  PrefillSource,
  PrefillSourceContext,
  PrefillSourceProvider,
  DataElement,
} from '../../types/prefill';
import { getAllAncestors } from '../../utils/graph';

/**
 * Produces one PrefillSource per upstream form (direct + transitive).
 *
 * The DAG traversal lives in `utils/graph` so this provider stays a thin
 * adapter — easy to read, easy to test, easy to swap.
 */
export const upstreamFormsProvider: PrefillSourceProvider = {
  id: 'upstream-forms',

  getSources({ graph, targetNode }: PrefillSourceContext): PrefillSource[] {
    const ancestors = getAllAncestors(graph, targetNode.id);
    const formsById = new Map(graph.forms.map((f) => [f.id, f]));

    const sources: PrefillSource[] = [];

    for (const node of ancestors) {
      const form = formsById.get(node.data.component_id);
      if (!form) continue;

      // Preserve API insertion order — the brief's screenshot lists fields
      // in the order the schema returns them (e.g. completed_at before button),
      // not alphabetical. JS object iteration order is stable for string keys.
      const elements: DataElement[] = Object.entries(
        form.field_schema.properties,
      ).map(
        ([fieldName, schema]): DataElement => ({
          id: fieldName,
          label: fieldName,
          valueType: schema.type,
        }),
      );

      sources.push({
        id: `form:${node.id}`,
        label: node.data.name,
        kind: 'upstream-form',
        elements,
      });
    }

    return sources;
  },
};
