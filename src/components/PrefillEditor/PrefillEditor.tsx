import { useEffect, useMemo, useState } from 'react';
import type { ActionBlueprintGraph, GraphNode } from '../../types/graph';
import type { PrefillMapping } from '../../types/prefill';
import { resolveSources } from '../../prefill/registry';
import type { PrefillStore } from '../../hooks/usePrefillMappings';
import { PrefillModal } from '../PrefillModal';

interface Props {
  graph: ActionBlueprintGraph;
  node: GraphNode;
  store: PrefillStore;
  onClose: () => void;
}

/**
 * Editor for one form's prefill configuration.
 *
 * Layout:
 *   ┌──────────────────────────────────────────┐
 *   │ Prefill                            [ × ] │   ← title + close
 *   │ Prefill fields for this form     [ ◎─── ]│   ← subtitle + on/off toggle
 *   │                                          │
 *   │ [ ▣ field_name              ]            │   unconfigured row
 *   │ [ ▣ field_name: Source.elem        ✕ ]   │   filled row
 *   └──────────────────────────────────────────┘
 *
 * The toggle controls per-node `isEnabled` in the store. When off, rows
 * still render but are visually muted and can't be clicked. Esc also
 * closes the panel as a keyboard shortcut.
 */
export function PrefillEditor({ graph, node, store, onClose }: Props) {
  const form = graph.forms.find((f) => f.id === node.data.component_id);
  const [editing, setEditing] = useState<string | null>(null);
  const enabled = store.isEnabled(node.id);

  // Esc closes the panel as a keyboard shortcut. Skipped while the data-
  // element modal is open — that modal owns Esc in its own scope.
  useEffect(() => {
    if (editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, onClose]);

  const sources = useMemo(
    () => (form ? resolveSources({ graph, targetNode: node }) : []),
    [graph, node, form],
  );

  if (!form) {
    return (
      <div className="prefill-panel">
        <PanelHeader
          subtitle={`No form definition found for ${node.data.name}.`}
          enabled={enabled}
          onToggle={(v) => store.setEnabled(node.id, v)}
          onClose={onClose}
        />
      </div>
    );
  }

  // Preserve API insertion order to match the brief's screenshots.
  const fieldNames = Object.keys(form.field_schema.properties);

  return (
    <section className="prefill-panel" aria-label={`Prefill for ${node.data.name}`}>
      <PanelHeader
        subtitle="Prefill fields for this form"
        enabled={enabled}
        onToggle={(v) => store.setEnabled(node.id, v)}
        onClose={onClose}
      />

      <div className="prefill-panel__rows">
        {fieldNames.map((field) => {
          const mapping = store.get(node.id, field);
          return (
            <PrefillFieldRow
              key={field}
              fieldName={field}
              mapping={mapping}
              disabled={!enabled}
              onEdit={() => setEditing(field)}
              onClear={() => store.clear(node.id, field)}
            />
          );
        })}
      </div>

      {editing && enabled && (
        <PrefillModal
          sources={sources}
          destinationField={editing}
          onCancel={() => setEditing(null)}
          onSelect={(mapping: PrefillMapping) => {
            store.set(node.id, editing, mapping);
            setEditing(null);
          }}
        />
      )}
    </section>
  );
}

function PanelHeader({
  subtitle,
  enabled,
  onToggle,
  onClose,
}: {
  subtitle: string;
  enabled: boolean;
  onToggle: (v: boolean) => void;
  onClose: () => void;
}) {
  return (
    <div className="prefill-panel__head">
      <div className="prefill-panel__head-row">
        <h3 className="prefill-panel__title">Prefill</h3>
        <button
          type="button"
          className="prefill-panel__close"
          onClick={onClose}
          aria-label="Close prefill panel"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
      <div className="prefill-panel__head-row prefill-panel__head-row--sub">
        <p className="prefill-panel__subtitle">{subtitle}</p>
        <ToggleSwitch
          checked={enabled}
          onChange={onToggle}
          ariaLabel="Enable prefill for this form"
        />
      </div>
    </div>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <label className={`toggle${checked ? ' toggle--on' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={ariaLabel}
      />
      <span className="toggle__track" aria-hidden="true">
        <span className="toggle__thumb" />
      </span>
    </label>
  );
}

function DatabaseIcon() {
  return (
    <span className="prefill-field__icon" aria-hidden="true">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14a9 3 0 0 0 18 0V5" />
        <path d="M3 12a9 3 0 0 0 18 0" />
      </svg>
    </span>
  );
}

function PrefillFieldRow({
  fieldName,
  mapping,
  disabled,
  onEdit,
  onClear,
}: {
  fieldName: string;
  mapping: PrefillMapping | undefined;
  disabled: boolean;
  onEdit: () => void;
  onClear: () => void;
}) {
  if (!mapping) {
    return (
      <button
        type="button"
        className={`prefill-field${disabled ? ' prefill-field--disabled' : ''}`}
        onClick={onEdit}
        disabled={disabled}
      >
        <DatabaseIcon />
        <span className="prefill-field__label">{fieldName}</span>
      </button>
    );
  }
  return (
    <div
      className={`prefill-field prefill-field--filled${
        disabled ? ' prefill-field--disabled' : ''
      }`}
    >
      <DatabaseIcon />
      <button
        type="button"
        className="prefill-field__label prefill-field__label--button"
        onClick={onEdit}
        disabled={disabled}
      >
        {fieldName}:
        <span className="prefill-field__value">
          {mapping.sourceLabel}.{mapping.elementLabel}
        </span>
      </button>
      <button
        type="button"
        className="prefill-field__clear"
        onClick={(e) => {
          e.stopPropagation();
          onClear();
        }}
        disabled={disabled}
        aria-label={`Clear prefill for ${fieldName}`}
      >
        ×
      </button>
    </div>
  );
}
