import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';

export interface FormNodeData {
  name: string;
  selected?: boolean;
}

/**
 * Custom React Flow node matching the card style from the brief:
 *
 *   ┌──────────────────────────┐
 *   │  ▣   Form                │
 *   │      Form A              │
 *   └──────────────────────────┘
 *
 * Handles are rendered on left/right edges so edges connect cleanly in the
 * left-to-right flow direction.
 */
function FormNodeComponent({ data, selected }: NodeProps<FormNodeData>) {
  return (
    <div className={`form-node${selected ? ' form-node--selected' : ''}`}>
      <Handle type="target" position={Position.Left} />
      <div className="form-node__icon" aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <line x1="3" y1="9" x2="21" y2="9" />
          <line x1="9" y1="21" x2="9" y2="9" />
        </svg>
      </div>
      <div className="form-node__body">
        <div className="form-node__kind">Form</div>
        <div className="form-node__name">{data.name}</div>
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export const FormNode = memo(FormNodeComponent);
