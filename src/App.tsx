import { useState } from 'react';
import { useBlueprintGraph } from './hooks/useBlueprintGraph';
import { usePrefillMappings } from './hooks/usePrefillMappings';
import { FormsCanvas } from './components/FormsCanvas';
import { PrefillEditor } from './components/PrefillEditor';
import type { GraphNode } from './types/graph';

export default function App() {
  const { data: graph, loading, error } = useBlueprintGraph();
  const store = usePrefillMappings();
  const [selected, setSelected] = useState<GraphNode | null>(null);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Journey Builder</h1>
        <p>Configure prefill mappings for forms in your action blueprint.</p>
      </header>

      <main className="app-main app-main--canvas">
        {loading && <div className="app-status">Loading blueprint…</div>}

        {error && (
          <div className="app-status app-status--error">
            <strong>Could not load blueprint.</strong>
            <div>{error.message}</div>
            <div style={{ marginTop: 8, fontSize: 12 }}>
              Make sure the mock server is running. See README for setup.
            </div>
          </div>
        )}

        {graph && (
          <>
            <FormsCanvas
              graph={graph}
              selectedNodeId={selected?.id ?? null}
              onSelect={setSelected}
            />
            {selected && (
              <aside className="prefill-drawer">
                <PrefillEditor
                  graph={graph}
                  node={selected}
                  store={store}
                  onClose={() => setSelected(null)}
                />
              </aside>
            )}
          </>
        )}
      </main>
    </div>
  );
}
