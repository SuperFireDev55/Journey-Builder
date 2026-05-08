import type {
  PrefillSource,
  PrefillSourceContext,
  PrefillSourceProvider,
} from '../types/prefill';
import { upstreamFormsProvider } from './sources/upstreamForms';
import { globalPropertiesProvider } from './sources/globalProperties';

/**
 * The list of providers consulted when building the "Available data" tree.
 *
 * To add a new data source (e.g. "Workflow Variables", "Tenant Settings",
 * "Previous Action Outputs"):
 *   1. Implement a PrefillSourceProvider in `prefill/sources/<name>.ts`.
 *   2. Add it to this array.
 *
 * That's it. No changes to the modal, the editor, the storage layer, or
 * the type system.
 */
export const DEFAULT_PROVIDERS: PrefillSourceProvider[] = [
  // Globals first so they sit at the top of the tree, matching the brief.
  globalPropertiesProvider,
  upstreamFormsProvider,
];

/**
 * Resolve all sources for a given target node by running every provider.
 * Pure function — easy to test, easy to memoize at the call site.
 */
export function resolveSources(
  ctx: PrefillSourceContext,
  providers: PrefillSourceProvider[] = DEFAULT_PROVIDERS,
): PrefillSource[] {
  return providers.flatMap((p) => p.getSources(ctx));
}
