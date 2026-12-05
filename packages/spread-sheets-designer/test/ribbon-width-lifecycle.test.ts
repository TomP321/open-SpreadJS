// @vitest-environment jsdom
import { act, createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRibbonWidth } from '../lib/app-helpers.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { DesignerContext } from '../lib/store.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const WidthProbe = () => createElement('output', null, useRibbonWidth());

describe('ribbon width subscription', () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let host: HTMLDivElement;
  let activeObservers: Map<HTMLElement, Set<() => void>>;

  function render(target: HTMLElement) {
    // The hook only consumes the Designer host; no workbook is needed by this fixture.
    const designer = { host: target } as DesignerApi;
    act(() =>
      root.render(
        createElement(
          StrictMode,
          null,
          createElement(
            DesignerContext.Provider,
            { value: designer },
            createElement(WidthProbe),
          ),
        ),
      ),
    );
  }

  function resizeHost(target: HTMLElement, width: number) {
    Object.defineProperty(target, 'clientWidth', {
      configurable: true,
      value: width,
    });
    act(() => activeObservers.get(target)?.forEach((notify) => notify()));
  }

  beforeEach(() => {
    container = document.createElement('div');
    host = document.createElement('div');
    document.body.append(container, host);
    root = createRoot(container);
    activeObservers = new Map();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        private target?: HTMLElement;
        constructor(private notify: () => void) {}
        observe(target: HTMLElement) {
          this.target = target;
          const callbacks = activeObservers.get(target) ?? new Set();
          callbacks.add(this.notify);
          activeObservers.set(target, callbacks);
        }
        disconnect() {
          if (this.target)
            activeObservers.get(this.target)?.delete(this.notify);
        }
      },
    );
    vi.stubGlobal('innerWidth', 900);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('tracks host width and viewport fallback, replaces its subscription and cleans up in StrictMode', () => {
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');
    resizeHost(host, 1200);
    render(host);
    expect(container.textContent).toBe('1200');
    expect(activeObservers.get(host)?.size).toBe(1);

    resizeHost(host, 650);
    expect(container.textContent).toBe('650');
    resizeHost(host, 0);
    expect(container.textContent).toBe('900');
    vi.stubGlobal('innerWidth', 720);
    act(() => window.dispatchEvent(new Event('resize')));
    expect(container.textContent).toBe('720');
    expect(activeObservers.get(host)?.size).toBe(1);

    const replacement = document.createElement('div');
    resizeHost(replacement, 1100);
    render(replacement);
    expect(container.textContent).toBe('1100');
    expect(activeObservers.get(host)?.size).toBe(0);
    expect(activeObservers.get(replacement)?.size).toBe(1);
    resizeHost(host, 300);
    expect(container.textContent).toBe('1100');

    act(() => root.render(null));
    expect(activeObservers.get(replacement)?.size).toBe(0);
    const added = addListener.mock.calls
      .filter(([event]) => event === 'resize')
      .map(([, listener]) => listener);
    const removed = removeListener.mock.calls
      .filter(([event]) => event === 'resize')
      .map(([, listener]) => listener);
    expect(added.length).toBeGreaterThan(0);
    expect(removed).toEqual(added);
  });

  it('continues updating from window resize when ResizeObserver is unavailable', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    render(host);
    expect(container.textContent).toBe('900');
    resizeHost(host, 850);
    act(() => window.dispatchEvent(new Event('resize')));
    expect(container.textContent).toBe('850');
  });
});
