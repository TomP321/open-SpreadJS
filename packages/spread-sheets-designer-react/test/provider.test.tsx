// @vitest-environment jsdom
import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { Designer, DesignerProvider, useDesigner } from '../lib/main.tsx';

vi.mock('@mescius/spread-sheets-designer', () => ({
  Designer: class {
    destroy = vi.fn();
    setConfig = vi.fn();
    setConfigProviderTheme = vi.fn();
  },
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('exposes the live Designer and clears it on host unmount', () => {
  const root = createRoot(document.createElement('div'));
  const initialized = vi.fn();
  const observed = vi.fn();
  function Consumer() {
    observed(useDesigner());
    return null;
  }
  function render(show: boolean) {
    root.render(
      <StrictMode>
        <DesignerProvider>
          {show && <Designer designerInitialized={initialized} />}
          <Consumer />
        </DesignerProvider>
      </StrictMode>,
    );
  }
  try {
    act(() => render(true));
    const instance = initialized.mock.lastCall![0];
    expect(observed.mock.lastCall).toEqual([instance]);
    for (const [earlier] of initialized.mock.calls.slice(0, -1))
      expect(earlier.destroy).toHaveBeenCalledTimes(1);
    act(() => render(false));
    expect(observed.mock.lastCall).toEqual([null]);
    expect(instance.destroy).toHaveBeenCalledTimes(1);
  } finally {
    act(() => root.unmount());
  }
});

it('throws if useDesigner is used outside its provider', () => {
  const root = createRoot(document.createElement('div'));
  function Consumer() {
    useDesigner();
    return null;
  }
  try {
    expect(() => act(() => root.render(<Consumer />))).toThrow(
      'useDesigner must be used within a DesignerProvider',
    );
  } finally {
    act(() => root.unmount());
  }
});
