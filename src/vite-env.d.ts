/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_TENANT_ID?: string;
  readonly VITE_BLUEPRINT_ID?: string;
  /** When 'true', skip the network fetch and serve the bundled seed. */
  readonly VITE_USE_SEED?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
