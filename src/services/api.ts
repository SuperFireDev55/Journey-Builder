import type { ActionBlueprintGraph } from '../types/graph';
import { SEED_BLUEPRINT } from './seedBlueprint';

/**
 * Base URL for the Avantos mock server. Defaults to the documented mock
 * server but is overridable via Vite env vars so reviewers can point this
 * at a local mock without code changes.
 *
 * If the mock server is unreachable (or `VITE_USE_SEED=true`), we fall back
 * to a bundled blueprint so the UI is always demoable.
 */
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

const TENANT_ID = import.meta.env.VITE_TENANT_ID ?? '123';
const BLUEPRINT_ID = import.meta.env.VITE_BLUEPRINT_ID ?? 'bp_456';
const USE_SEED = import.meta.env.VITE_USE_SEED === 'true';

export async function fetchActionBlueprintGraph(
  signal?: AbortSignal,
): Promise<ActionBlueprintGraph> {
  if (USE_SEED) return SEED_BLUEPRINT;

  const url = `${BASE_URL}/api/v1/${TENANT_ID}/actions/blueprints/${BLUEPRINT_ID}/graph`;

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error(
        `Failed to load blueprint graph: ${res.status} ${res.statusText}`,
      );
    }
    return (await res.json()) as ActionBlueprintGraph;
  } catch (err) {
    if (signal?.aborted) throw err;
    console.warn(
      `[journey-builder] Mock server at ${BASE_URL} unreachable — falling back to bundled seed blueprint.`,
      err,
    );
    return SEED_BLUEPRINT;
  }
}
