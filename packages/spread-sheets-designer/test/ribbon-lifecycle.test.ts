// @vitest-environment jsdom
import { act, createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import { useContextualTabActivation } from '../lib/ribbon/shell/useContextualTabActivation.ts';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import type { IDesignerConfig, IRibbonPanel } from '../lib/types.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const popup = (
  command: string,
  nonce: number,
  left = 300,
): RibbonMenuState => ({
  command,
  nonce,
  level: 0,
  anchor: new DOMRect(left, 70, 30, 20),
});
const panel = (id: string, contextual = true): IRibbonPanel => ({
  id,
  contextual,
  text: id,
  buttonGroups: [],
});

function fixture(host: HTMLElement) {
  const config: IDesignerConfig = {
    ribbon: { ribbonHeight: 142, panels: [panel('home', false)] },
  };
  const listeners = new Set<() => void>();
  let version = 0;
  return {
    host,
    config,
    resources: englishResources,
    activeTab: 'home',
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    getConfig: () => config,
    getCommand: () => ({
      commandName: 'actions',
      type: 'dropdown',
      subCommands: [],
    }),
    getCommandState: () => ({}),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getVersion: () => version,
    invalidate: vi.fn(() => {
      version++;
      listeners.forEach((listener) => listener());
    }),
  };
}

describe('ribbon commit lifecycle in StrictMode', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;
  const render = (child: React.ReactElement | null) =>
    act(() =>
      root.render(
        createElement(
          StrictMode,
          null,
          // The fixture implements the state, config and subscriptions used by the ribbon.
          createElement(
            DesignerContext.Provider,
            { value: designer as unknown as DesignerApi },
            child,
          ),
        ),
      ),
    );
  const surfaces = () => [
    ...host.querySelectorAll<HTMLElement>('.gc-designer-ribbon-dropdown'),
  ];
  const press = (target: HTMLElement) =>
    act(() =>
      target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })),
    );
  const escape = () =>
    act(() =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = fixture(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    vi.restoreAllMocks();
    host.remove();
  });

  it('measures the popup after its DOM styles are committed and clamps it when reanchored', () => {
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 400, 600),
    );
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: HTMLElement) {
        return this.classList.contains('gc-designer-ribbon-dropdown')
          ? new DOMRect(parseFloat(this.style.left), 90, 150, 60)
          : new DOMRect();
      },
    );
    designer.openMenu = popup('actions', 1);
    render(createElement(RibbonMenu));
    expect(surfaces()[0].style.left).toBe('244px');
    act(() => {
      designer.openMenu = popup('actions', 1, 100);
      designer.invalidate();
    });
    expect(surfaces()[0].style.left).toBe('100px');
    act(() => {
      designer.openMenu = popup('actions', 1, 330);
      designer.invalidate();
    });
    expect(surfaces()[0].style.left).toBe('244px');
  });

  it('binds dismissal only once to the current leaf and cleans it up when detached', () => {
    const owner = document.createElement('button');
    document.body.append(owner);
    const parent = popup('actions', 1);
    try {
      designer._menuOwner = owner;
      designer.openMenu = parent;
      render(createElement(RibbonMenu));
      act(() => {
        designer.openMenu = { ...popup('actions', 2), parent };
        designer.invalidate();
      });
      expect(surfaces()).toHaveLength(2);
      designer.invalidate.mockClear();
      press(surfaces()[0]);
      expect(designer.openMenu?.nonce).toBe(2);
      expect(designer.invalidate).not.toHaveBeenCalled();
      escape();
      expect(designer.openMenu).toBeNull();
      expect(designer.invalidate).toHaveBeenCalledTimes(1);
      act(() => {
        designer.openMenu = parent;
        designer.invalidate();
      });
      designer.invalidate.mockClear();
      press(owner);
      expect(designer.openMenu).toBeNull();
      expect(designer._menuToggleClosedByPress).toBe(true);
      expect(designer.invalidate).toHaveBeenCalledTimes(1);
      act(() => {
        designer.openMenu = parent;
        designer.invalidate();
      });
      render(null);
      designer.invalidate.mockClear();
      press(owner);
      escape();
      expect(designer.openMenu).toBe(parent);
      expect(designer.invalidate).not.toHaveBeenCalled();
    } finally {
      owner.remove();
    }
  });

  it('activates newly visible tabs and falls back without reactivating a manually left tab', () => {
    const home = panel('home', false);
    const shape = panel('shapeDesign');
    const chart = panel('chartDesign');
    const sparkline = panel('sparkLineDesign');
    const Harness = ({ panels }: { panels: IRibbonPanel[] }) => {
      useDesignerVersion();
      const ref = useContextualTabActivation(panels);
      return createElement('div', { ref, 'data-active': designer.activeTab });
    };
    const show = (...panels: IRibbonPanel[]) =>
      render(createElement(Harness, { panels: [home, ...panels] }));
    show(sparkline);
    expect(designer.activeTab).toBe('home');
    expect(designer.invalidate).not.toHaveBeenCalled();
    show(shape, chart);
    expect(designer.activeTab).toBe('chartDesign');
    expect(designer.invalidate).toHaveBeenCalledTimes(1);
    expect(host.firstElementChild?.getAttribute('data-active')).toBe(
      'chartDesign',
    );
    show(shape);
    expect(designer.activeTab).toBe('shapeDesign');
    act(() => {
      designer.activeTab = 'home';
      designer.invalidate();
    });
    show(shape);
    expect(designer.activeTab).toBe('home');
    show();
    show(shape);
    expect(designer.activeTab).toBe('shapeDesign');
    show(sparkline);
    expect(designer.activeTab).toBe('home');
  });
});
