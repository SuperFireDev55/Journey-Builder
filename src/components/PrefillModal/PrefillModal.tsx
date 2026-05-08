import { useEffect, useMemo, useState } from 'react';
import type {
  DataElement,
  PrefillMapping,
  PrefillSource,
} from '../../types/prefill';

interface Props {
  /** All sources resolved by the registry for the target node. */
  sources: PrefillSource[];
  /** The destination field the user is configuring. */
  destinationField: string;
  onCancel: () => void;
  onSelect: (mapping: PrefillMapping) => void;
}

/**
 * Two-pane modal:
 *   left  — collapsible tree of sources, with a search filter
 *   right — placeholder pane (kept for future preview / details)
 *
 * Selection is a single DataElement inside one Source. We keep that as
 * an internal `selected` pair and only commit on SELECT.
 */
export function PrefillModal({
  sources,
  destinationField,
  onCancel,
  onSelect,
}: Props) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [selected, setSelected] = useState<{
    sourceId: string;
    elementId: string;
  } | null>(null);

  // Esc closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const filteredSources = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sources;
    return sources
      .map((src) => {
        const matchesSource = src.label.toLowerCase().includes(q);
        const matchedElements = src.elements.filter((el) =>
          el.label.toLowerCase().includes(q),
        );
        if (matchesSource) return src; // show all elements when source matches
        if (matchedElements.length === 0) return null;
        return { ...src, elements: matchedElements };
      })
      .filter((s): s is PrefillSource => s !== null);
  }, [sources, query]);

  // When searching, auto-expand sources that have hits.
  useEffect(() => {
    if (!query.trim()) return;
    setExpanded(new Set(filteredSources.map((s) => s.id)));
  }, [query, filteredSources]);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const commit = () => {
    if (!selected) return;
    const src = sources.find((s) => s.id === selected.sourceId);
    const el = src?.elements.find((e) => e.id === selected.elementId);
    if (!src || !el) return;
    onSelect({
      sourceId: src.id,
      elementId: el.id,
      sourceLabel: src.label,
      elementLabel: el.label,
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Select data element to map to ${destinationField}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal">
        <div className="modal__head">
          <h2>Select data element to map</h2>
        </div>

        <div className="modal__body">
          <div className="modal__pane modal__pane--left">
            <h3>Available data</h3>
            <input
              type="search"
              className="modal__search"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search available data"
            />
            <SourceTree
              sources={filteredSources}
              expanded={expanded}
              onToggle={toggle}
              selected={selected}
              onSelectElement={(sourceId, elementId) =>
                setSelected({ sourceId, elementId })
              }
            />
          </div>

          <div className="modal__pane modal__empty-pane">
            <span>{/* reserved for future preview */}</span>
          </div>
        </div>

        <div className="modal__foot">
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!selected}
            onClick={commit}
          >
            Select
          </button>
        </div>
      </div>
    </div>
  );
}

interface TreeProps {
  sources: PrefillSource[];
  expanded: Set<string>;
  onToggle: (sourceId: string) => void;
  selected: { sourceId: string; elementId: string } | null;
  onSelectElement: (sourceId: string, elementId: string) => void;
}

function SourceTree({
  sources,
  expanded,
  onToggle,
  selected,
  onSelectElement,
}: TreeProps) {
  if (sources.length === 0) {
    return <div style={{ color: 'var(--color-text-subtle)' }}>No matches</div>;
  }
  return (
    <ul className="tree">
      {sources.map((src) => (
        <SourceRow
          key={src.id}
          source={src}
          isExpanded={expanded.has(src.id)}
          onToggle={onToggle}
          selected={selected}
          onSelectElement={onSelectElement}
        />
      ))}
    </ul>
  );
}

function SourceRow({
  source,
  isExpanded,
  onToggle,
  selected,
  onSelectElement,
}: {
  source: PrefillSource;
  isExpanded: boolean;
  onToggle: (sourceId: string) => void;
  selected: { sourceId: string; elementId: string } | null;
  onSelectElement: (sourceId: string, elementId: string) => void;
}) {
  const headerSelected = isExpanded;
  return (
    <li>
      <button
        type="button"
        className={`tree__row${headerSelected ? ' tree__row--selected' : ''}`}
        onClick={() => onToggle(source.id)}
        aria-expanded={isExpanded}
      >
        <span className="tree__chevron" aria-hidden="true">
          {isExpanded ? '▾' : '▸'}
        </span>
        {source.label}
      </button>
      {isExpanded && (
        <ul className="tree__children">
          {source.elements.map((el) => (
            <ElementRow
              key={`${source.id}:${el.id}`}
              element={el}
              isSelected={
                selected?.sourceId === source.id &&
                selected?.elementId === el.id
              }
              onSelect={() => onSelectElement(source.id, el.id)}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function ElementRow({
  element,
  isSelected,
  onSelect,
}: {
  element: DataElement;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        className={`tree__row tree__row--leaf${
          isSelected ? ' tree__row--selected' : ''
        }`}
        onClick={onSelect}
        onDoubleClick={onSelect}
        aria-selected={isSelected}
      >
        {element.label}
      </button>
    </li>
  );
}
