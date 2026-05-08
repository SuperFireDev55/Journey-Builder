import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { PrefillEditor } from '../components/PrefillEditor';
import { usePrefillMappings } from '../hooks/usePrefillMappings';
import { makeFixtureGraph } from './fixtures';
import type { GraphNode } from '../types/graph';

function Harness({ node }: { node: GraphNode }) {
  const store = usePrefillMappings();
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <PrefillEditor
      graph={makeFixtureGraph()}
      node={node}
      store={store}
      onClose={() => setOpen(false)}
    />
  );
}

describe('Prefill editor flow', () => {
  it('maps a Form D field to Form A.email through the modal', async () => {
    const user = userEvent.setup();
    const graph = makeFixtureGraph();
    const formD = graph.nodes.find((n) => n.id === 'node_d')!;

    render(<Harness node={formD} />);

    // Click the unconfigured "email" field to open the modal
    await user.click(screen.getByRole('button', { name: /^email$/ }));

    // Modal opens
    expect(
      screen.getByRole('dialog', { name: /select data element to map/i }),
    ).toBeInTheDocument();

    // Expand Form A
    await user.click(screen.getByRole('button', { name: 'Form A' }));

    // Pick its email field — scope to the dialog so we don't grab the
    // form-row "email" button on the panel behind it.
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'email' }));

    // Commit selection
    await user.click(screen.getByRole('button', { name: /^select$/i }));

    // Modal closes; the editor row now shows the chip
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/Form A\.email/)).toBeInTheDocument();
  });

  it('clears a configured mapping with the X button', async () => {
    const user = userEvent.setup();
    const graph = makeFixtureGraph();
    const formD = graph.nodes.find((n) => n.id === 'node_d')!;
    render(<Harness node={formD} />);

    // Configure first
    await user.click(screen.getByRole('button', { name: /^email$/ }));
    await user.click(screen.getByRole('button', { name: 'Form A' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'email' }));
    await user.click(screen.getByRole('button', { name: /^select$/i }));

    // Now clear it
    await user.click(
      screen.getByRole('button', { name: /clear prefill for email/i }),
    );

    expect(screen.queryByText(/Form A\.email/)).not.toBeInTheDocument();
  });

  it('toggling prefill off disables row interaction', async () => {
    const user = userEvent.setup();
    const graph = makeFixtureGraph();
    const formD = graph.nodes.find((n) => n.id === 'node_d')!;
    render(<Harness node={formD} />);

    // Toggle off
    await user.click(
      screen.getByRole('checkbox', { name: /enable prefill for this form/i }),
    );

    // Field row buttons should now be disabled
    const emailRow = screen.getByRole('button', { name: /^email$/ });
    expect(emailRow).toBeDisabled();

    // Clicking the disabled row should NOT open the modal
    await user.click(emailRow);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the panel when the X button is clicked', async () => {
    const user = userEvent.setup();
    const graph = makeFixtureGraph();
    const formD = graph.nodes.find((n) => n.id === 'node_d')!;
    render(<Harness node={formD} />);

    // Panel is open initially
    expect(screen.getByRole('region', { name: /prefill for/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close prefill panel/i }));

    expect(screen.queryByRole('region', { name: /prefill for/i })).not.toBeInTheDocument();
  });
});
