import { useCallback, useState } from 'react';
import type { PrefillMapping } from '../types/prefill';

/**
 * Per-node prefill state.
 *
 *   { [nodeId]: { [fieldName]: PrefillMapping } }
 *
 * Plus an `enabled` flag per node, controlled by the toggle switch in the
 * brief's prefill panel. When disabled, the rows are rendered but reads
 * still work (so future "previously configured" mappings stay visible).
 *
 * Owned in memory only. The mock server doesn't accept writes, and persisting
 * to localStorage would muddy the demo — reviewers want to see the in-app
 * state transitions cleanly. Easy to swap for a real persistence layer later
 * because the surface area is small.
 */
type MappingsByNode = Record<string, Record<string, PrefillMapping>>;
type EnabledByNode = Record<string, boolean>;

export interface PrefillStore {
  get(nodeId: string, fieldName: string): PrefillMapping | undefined;
  getAll(nodeId: string): Record<string, PrefillMapping>;
  set(nodeId: string, fieldName: string, mapping: PrefillMapping): void;
  clear(nodeId: string, fieldName: string): void;
  /** Whether prefill is enabled for this node (default: true). */
  isEnabled(nodeId: string): boolean;
  setEnabled(nodeId: string, enabled: boolean): void;
}

export function usePrefillMappings(): PrefillStore {
  const [byNode, setByNode] = useState<MappingsByNode>({});
  const [enabledByNode, setEnabledByNode] = useState<EnabledByNode>({});

  const get = useCallback(
    (nodeId: string, fieldName: string) => byNode[nodeId]?.[fieldName],
    [byNode],
  );

  const getAll = useCallback(
    (nodeId: string) => byNode[nodeId] ?? {},
    [byNode],
  );

  const set = useCallback(
    (nodeId: string, fieldName: string, mapping: PrefillMapping) => {
      setByNode((prev) => ({
        ...prev,
        [nodeId]: { ...(prev[nodeId] ?? {}), [fieldName]: mapping },
      }));
    },
    [],
  );

  const clear = useCallback((nodeId: string, fieldName: string) => {
    setByNode((prev) => {
      const nodeMap = prev[nodeId];
      if (!nodeMap || !(fieldName in nodeMap)) return prev;
      const { [fieldName]: _removed, ...rest } = nodeMap;
      void _removed;
      return { ...prev, [nodeId]: rest };
    });
  }, []);

  const isEnabled = useCallback(
    (nodeId: string) => enabledByNode[nodeId] !== false,
    [enabledByNode],
  );

  const setEnabled = useCallback((nodeId: string, enabled: boolean) => {
    setEnabledByNode((prev) => ({ ...prev, [nodeId]: enabled }));
  }, []);

  return { get, getAll, set, clear, isEnabled, setEnabled };
}
