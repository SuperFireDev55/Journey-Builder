import { useEffect, useState } from 'react';
import type { ActionBlueprintGraph } from '../types/graph';
import { fetchActionBlueprintGraph } from '../services/api';

interface State {
  data: ActionBlueprintGraph | null;
  loading: boolean;
  error: Error | null;
}

export function useBlueprintGraph(): State {
  const [state, setState] = useState<State>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ data: null, loading: true, error: null });

    fetchActionBlueprintGraph(ctrl.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        setState({
          data: null,
          loading: false,
          error: err instanceof Error ? err : new Error(String(err)),
        });
      });

    return () => ctrl.abort();
  }, []);

  return state;
}
