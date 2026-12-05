// @vitest-environment jsdom
import { act, useContext, type FC } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import type { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';
import {
  Designer,
  DesignerContext,
  DesignerProvider,
  useDesigner,
  type DesignerProp,
  type DesignerProviderProps,
} from '../lib/main.tsx';

const { destroy, construct } = vi.hoisted(() => ({
  destroy: vi.fn(),
  construct: vi.fn(),
}));

// Test the React host and context independently of the Designer's canvas UI.
vi.mock('@mescius/spread-sheets-designer', () => ({
  Designer: class {
    constructor(...args: unknown[]) {
      construct(...args);
    }
    destroy = destroy;
    setConfig = vi.fn();
    setConfigProviderTheme = vi.fn();
  },
}));

it('exposes the typed host and distinguishes absent, empty and live Designer contexts', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  const root = createRoot(host);
  const initialized = vi.fn<(designer: DesignerComponent) => void>();
  const observeContext = vi.fn();
  const observeHook = vi.fn();
  const ContextConsumer: FC = () => {
    observeContext(useContext(DesignerContext));
    return null;
  };
  const HookConsumer: FC = () => {
    observeHook(useDesigner());
    return null;
  };
  const designerProps: DesignerProp = {
    config: { ribbon: [] },
    spreadOptions: { sheetCount: 2 },
    styleInfo: { height: 480 },
    className: 'designer-host',
    designerInitialized: initialized,
  };
  function renderProvider(showHost: boolean) {
    const providerProps: DesignerProviderProps = {
      children: (
        <>
          {showHost && <Designer {...designerProps} />}
          <ContextConsumer />
          <HookConsumer />
        </>
      ),
    };
    root.render(<DesignerProvider {...providerProps} />);
  }
  try {
    act(() => root.render(<ContextConsumer />));
    expect(observeContext.mock.lastCall).toEqual([undefined]);
    act(() => renderProvider(false));
    expect(observeContext.mock.lastCall).toEqual([null]);
    expect(observeHook.mock.lastCall).toEqual([null]);
    act(() => renderProvider(true));
    expect(host.firstElementChild?.getAttribute('style')).toContain(
      'height: 480px',
    );
    expect(host.firstElementChild?.className).toBe('designer-host');
    expect(construct).toHaveBeenCalledExactlyOnceWith(
      host.firstElementChild,
      designerProps.config,
      undefined,
      designerProps.spreadOptions,
    );
    expect(initialized).toHaveBeenCalledTimes(1);
    const designer = initialized.mock.calls[0][0];
    expect(observeContext.mock.lastCall).toEqual([designer]);
    expect(observeHook.mock.lastCall).toEqual([designer]);
    act(() => renderProvider(false));
    expect(observeContext.mock.lastCall).toEqual([null]);
    expect(observeHook.mock.lastCall).toEqual([null]);
    expect(destroy).toHaveBeenCalledTimes(1);
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
