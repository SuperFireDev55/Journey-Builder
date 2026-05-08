import { describe, expect, it } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePrefillMappings } from '../hooks/usePrefillMappings';

describe('usePrefillMappings', () => {
  it('sets and gets a mapping for a single field', () => {
    const { result } = renderHook(() => usePrefillMappings());
    act(() => {
      result.current.set('node_d', 'email', {
        sourceId: 'form:node_a',
        elementId: 'email',
        sourceLabel: 'Form A',
        elementLabel: 'email',
      });
    });
    const m = result.current.get('node_d', 'email');
    expect(m?.sourceLabel).toBe('Form A');
    expect(m?.elementLabel).toBe('email');
  });

  it('clears one field without affecting siblings', () => {
    const { result } = renderHook(() => usePrefillMappings());
    act(() => {
      result.current.set('node_d', 'email', {
        sourceId: 'a', elementId: 'email', sourceLabel: 'A', elementLabel: 'email',
      });
      result.current.set('node_d', 'name', {
        sourceId: 'a', elementId: 'name', sourceLabel: 'A', elementLabel: 'name',
      });
    });
    act(() => result.current.clear('node_d', 'email'));
    expect(result.current.get('node_d', 'email')).toBeUndefined();
    expect(result.current.get('node_d', 'name')).toBeDefined();
  });

  it('isolates state across nodes', () => {
    const { result } = renderHook(() => usePrefillMappings());
    act(() => {
      result.current.set('node_d', 'email', {
        sourceId: 'a', elementId: 'email', sourceLabel: 'A', elementLabel: 'email',
      });
    });
    expect(result.current.get('node_e', 'email')).toBeUndefined();
  });

  it('defaults isEnabled to true and persists per-node toggling', () => {
    const { result } = renderHook(() => usePrefillMappings());
    expect(result.current.isEnabled('node_d')).toBe(true);

    act(() => result.current.setEnabled('node_d', false));
    expect(result.current.isEnabled('node_d')).toBe(false);
    expect(result.current.isEnabled('node_e')).toBe(true);

    act(() => result.current.setEnabled('node_d', true));
    expect(result.current.isEnabled('node_d')).toBe(true);
  });
});
