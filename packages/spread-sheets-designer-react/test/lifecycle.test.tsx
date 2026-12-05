// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Designer } from '../lib/main.tsx';

const { construct, setConfig, destroy } = vi.hoisted(() => ({
  construct: vi.fn(),
  setConfig: vi.fn(),
  destroy: vi.fn(),
}));

// Isolate the wrapper lifecycle from canvas rendering (covered in the Designer suite).
vi.mock('@mescius/spread-sheets-designer', () => ({
  Designer: class {
    constructor(...args: unknown[]) {
      construct(...args);
    }
    setConfig = setConfig;
    setConfigProviderTheme = vi.fn();
    destroy = destroy;
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});
afterEach(() => vi.unstubAllGlobals());

it('initializes the Designer, forwards config changes and destroys it on unmount', async () => {
  const host = document.createElement('div');
  const root = createRoot(host);
  const initialized = vi.fn();
  const config = { ribbon: [] };
  const nextConfig = { ribbon: [] };
  const spreadOptions = { sheetCount: 2 };
  try {
    await act(async () =>
      root.render(
        <Designer
          config={config}
          spreadOptions={spreadOptions}
          designerInitialized={initialized}
          className="wrapper"
        />,
      ),
    );
    expect(construct).toHaveBeenCalledExactlyOnceWith(
      host.firstElementChild,
      config,
      undefined,
      spreadOptions,
    );
    expect(host.firstElementChild?.className).toBe('wrapper');
    expect(initialized).toHaveBeenCalledTimes(1);
    await act(async () =>
      root.render(
        <Designer config={nextConfig} designerInitialized={initialized} />,
      ),
    );
    expect(setConfig).toHaveBeenCalledExactlyOnceWith(nextConfig);
    expect(construct).toHaveBeenCalledTimes(1);
    expect(initialized).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => root.unmount());
  }
  expect(destroy).toHaveBeenCalledTimes(1);
  expect(host.childElementCount).toBe(0);
});
