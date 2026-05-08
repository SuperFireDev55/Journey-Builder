# Journey Builder — Avantos Coding Challenge

A React + TypeScript implementation of the prefill mapping UI for Avantos's
node-based form builder. Given a DAG of forms returned by
`action-blueprint-graph-get`, this app lets a user:

1. See the blueprint as a node-based DAG canvas (React Flow).
2. Click any form node and configure prefill for each of its fields.
3. Map each field to data from any combination of:
   - **Direct** upstream form fields
   - **Transitive** upstream form fields (via DAG traversal)
   - **Global** properties (Action Properties, Client Org Properties)
4. Toggle prefill on/off per form, or clear individual mappings.

The interesting design work is in `src/prefill/` — see
[Adding a new data source](#adding-a-new-data-source) below.

---

## Running locally

### Prerequisites
- Node.js 18+
- *(Optional)* the Avantos mock server. If it's not running, the app falls
  back to a bundled seed blueprint so the UI is always demoable.

### Install and run

```bash
npm install
npm run dev
```

The Vite dev server defaults to **http://localhost:3000**. If the Avantos
mock server is already on port 3000, override one of them:

```bash
# Option 1: run the app on a different port
npm run dev -- --port 5173

# Option 2: point the app at a different mock-server URL
echo 'VITE_API_BASE_URL=http://localhost:8080' > .env.local
```

If neither a mock server nor a base URL is reachable, the app
**automatically falls back to a bundled seed blueprint** (with a
`console.warn`) so reviewers don't need any external setup.

### Environment variables

| Variable             | Default                     | Purpose                                                  |
|----------------------|-----------------------------|----------------------------------------------------------|
| `VITE_API_BASE_URL`  | `http://localhost:3000`     | Base URL of the mock server                              |
| `VITE_TENANT_ID`     | `123`                       | Tenant id in the request path                            |
| `VITE_BLUEPRINT_ID`  | `bp_456`                    | Blueprint id in the request path                         |
| `VITE_USE_SEED`      | *(unset)*                   | When `true`, skip the network fetch and serve the seed   |

### Testing

```bash
npm test           # one-shot
npm run test:watch # watch mode
```

The suite covers DAG traversal, the prefill source registry (including
adding a new provider), the mapping store (incl. per-node enable/disable),
and the full modal-→-select-→-chip user flow.

### Build

```bash
npm run build
npm run preview
```

---

## Architecture

```
src/
├── App.tsx                         # Top-level shell + state wiring
├── main.tsx                        # React entry
├── styles.css                      # Global tokens + component styles
│
├── types/
│   ├── graph.ts                    # API response types
│   └── prefill.ts                  # PrefillSource / DataElement / Mapping / Provider
│
├── services/
│   ├── api.ts                      # fetchActionBlueprintGraph (with seed fallback)
│   └── seedBlueprint.ts            # Bundled blueprint used when mock is unreachable
│
├── utils/
│   └── graph.ts                    # DAG traversal: direct + transitive ancestors
│
├── prefill/
│   ├── registry.ts                 # Composes providers → list of sources
│   └── sources/
│       ├── upstreamForms.ts        # Provider: ancestors of the target node
│       └── globalProperties.ts     # Provider: Action / Client Org
│
├── hooks/
│   ├── useBlueprintGraph.ts        # Loads the blueprint
│   └── usePrefillMappings.ts       # In-memory mapping store + per-node enable flag
│
├── components/
│   ├── FormsCanvas/                # React Flow DAG canvas + custom FormNode
│   ├── PrefillEditor/              # Per-form panel: toggle, field rows, X close
│   └── PrefillModal/               # "Select data element to map" tree modal
│
└── __tests__/                      # Vitest + Testing Library
```

### Component responsibilities

- **`FormsCanvas`** — renders the DAG with a custom `FormNode` card. Click
  a node to select it; selection lifts to `App.tsx`.
- **`PrefillEditor`** — slides in as a right-side drawer when a node is
  selected. Header has the "Prefill" title, X close button, "Prefill fields
  for this form" subtitle, and a toggle that controls per-node prefill
  enable/disable.
- **`PrefillModal`** — two-pane modal with searchable, expandable source
  tree on the left. Source list is composed from all registered providers.

### The key abstraction: `PrefillSourceProvider`

The challenge calls out three categories of prefill data and asks for the
design to support **future, new data sources** without code changes
elsewhere. The whole UI is built around a single interface (`src/types/prefill.ts`):

```ts
interface PrefillSourceProvider {
  id: string;
  getSources(ctx: { graph; targetNode }): PrefillSource[];
}
```

A `PrefillSource` is a labelled bucket of `DataElement`s — that's the only
shape the modal's tree, the editor's chips, and the mapping store all
operate on. Providers are composed in `src/prefill/registry.ts`.

Two providers ship today:

- **`upstreamFormsProvider`** — uses `getAllAncestors(...)` on the DAG, then
  emits one source per ancestor form with its fields as elements.
- **`globalPropertiesProvider`** — emits two static sources for Action
  Properties and Client Organisation Properties.

Both are implemented in ~30 lines each and are completely independent of
the UI.

---

## Adding a new data source

Say we want to add **Workflow Variables** as a fourth category.

1. Create `src/prefill/sources/workflowVariables.ts`:

   ```ts
   import type { PrefillSourceProvider } from '../../types/prefill';

   export const workflowVariablesProvider: PrefillSourceProvider = {
     id: 'workflow-variables',
     getSources() {
       return [
         {
           id: 'global:workflow',
           label: 'Workflow Variables',
           kind: 'global',
           elements: [
             { id: 'run_id', label: 'run_id' },
             { id: 'started_at', label: 'started_at' },
           ],
         },
       ];
     },
   };
   ```

2. Register it in `src/prefill/registry.ts`:

   ```ts
   import { workflowVariablesProvider } from './sources/workflowVariables';

   export const DEFAULT_PROVIDERS = [
     globalPropertiesProvider,
     upstreamFormsProvider,
     workflowVariablesProvider, // ← only addition
   ];
   ```

That's it. The modal picks it up automatically, the editor stores selections
under the new `sourceId`, and the chip renders using `sourceLabel`/
`elementLabel` cached on the mapping. No component changes, no type changes.

There's a test in `__tests__/registry.test.ts` that exercises this exact
flow — adding a custom provider at runtime and asserting it appears.

---

## Notes on scope

- **DAG canvas is included.** The brief says it isn't required ("you do
  not need to render the forms as a node-based UI"), but the canvas
  matches the brief's hero screenshot and uses `position` data already
  present on each node. Clicking a node opens the prefill drawer.
- **No persistence.** Mappings live in memory. The mock server has no
  write endpoint; a real implementation would slot a `PATCH` call into
  `usePrefillMappings.set` / `.clear` / `.setEnabled`.
- **Globals are seeded.** Action and Client Org elements are hard-coded
  per the prompt's "use whatever global data you want" guidance.
- **Form input rendering is out of scope.** This is a prefill *configurator*,
  not a form runner.
- **The toggle controls interaction only.** Disabling prefill on a form
  greys out the rows but does not delete existing mappings — a real
  implementation would decide whether the toggle implies a server-side
  flag or a deletion.

---

## Dependencies

- `react`, `react-dom` — UI
- `reactflow` — DAG canvas (`FormsCanvas`)

Dev: `vite`, `vitest`, `@testing-library/*`, `jsdom`, `typescript`.
