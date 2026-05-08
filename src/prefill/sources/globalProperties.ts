import type {
  PrefillSource,
  PrefillSourceProvider,
} from '../../types/prefill';

/**
 * Global data sources — Action Properties and Client Organisation Properties.
 *
 * The spec says "use whatever global data you want" for these, so we hard-code
 * a representative set. In a real app these would come from a config service
 * or a separate API call; the provider interface is the same either way.
 *
 * Adding a new global source = add another object to `globalSources` below
 * OR add a new provider entirely. Either works because the registry composes
 * providers, not sources.
 */

const ACTION_PROPERTIES: PrefillSource = {
  id: 'global:action',
  label: 'Action Properties',
  kind: 'global',
  elements: [
    { id: 'action_id', label: 'action_id', valueType: 'string' },
    { id: 'triggered_at', label: 'triggered_at', valueType: 'string' },
    { id: 'triggered_by', label: 'triggered_by', valueType: 'string' },
  ],
};

const CLIENT_ORG_PROPERTIES: PrefillSource = {
  id: 'global:client_org',
  label: 'Client Organisation Properties',
  kind: 'global',
  elements: [
    { id: 'org_id', label: 'org_id', valueType: 'string' },
    { id: 'org_name', label: 'org_name', valueType: 'string' },
    { id: 'tier', label: 'tier', valueType: 'string' },
  ],
};

export const globalPropertiesProvider: PrefillSourceProvider = {
  id: 'global-properties',
  getSources() {
    return [ACTION_PROPERTIES, CLIENT_ORG_PROPERTIES];
  },
};
