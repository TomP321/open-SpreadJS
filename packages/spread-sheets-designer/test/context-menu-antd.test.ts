// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import { DesignerContextMenu } from '../lib/context-menu.tsx';
import type { ContextMenuState, DesignerApi } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { installDesignerMenuData } from '../lib/context-menu-registry.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null, configurable: true });

function fixture(host: HTMLElement, workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  return {
    host, sheetHost: host, getWorkbook: () => workbook,
    resources: englishResources,
    contextMenu: { kind: 'tab', row: 0, col: 0, x: 50, y: 50, tabIndex: 1 } as ContextMenuState | null, // starts on a non-active tab; dismissal sets null
    subscribe: (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    getVersion: () => version,
    invalidate: () => { version++; for (const cb of listeners) cb(); },
    workbookStructureProtected: false,
    runUndoable: vi.fn(),
    showDialog: vi.fn(),
    showMoveOrCopySheet: vi.fn(),
    showUnhideSheet: vi.fn(),
  };
}

describe('Ant Design sheet-tab context menu', () => {
  let host: HTMLElement;
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let root: ReturnType<typeof createRoot>;
  const item = (name: string): HTMLElement => {
    const element = Array.from(host.querySelectorAll<HTMLElement>('[role="menuitem"]'))
      .find((node) => (node.getAttribute('aria-label') ?? node.textContent?.trim()) === name);
    if (!element) throw new Error(`Context menu item not found: ${name}`);
    return element;
  };
  const key = (name: string): void => { act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })); }); };

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(2);
    // The designer normally installs its registry on the workbook during construction.
    // This fixture uses it directly through the public menuData installation API.
    // As in Designer's constructor, installation replaces the pristine core entries
    // (whose command type can also be a function) with the string-command registry.
    installDesignerMenuData(workbook.contextMenu as unknown as Parameters<typeof installDesignerMenuData>[0]);
    designer = fixture(host, workbook);
    root = createRoot(host);
    const Surface = (): React.ReactElement | null => {
      useDesignerVersion();
      return designer.contextMenu ? React.createElement(DesignerContextMenu) : null;
    };
    // The fixture provides precisely the DesignerApi members read by this tab-menu surface.
    act(() => root.render(React.createElement(DesignerContext.Provider, { value: designer as unknown as DesignerApi }, React.createElement(Surface))));
  });
  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy();
    host.remove();
  });

  it('disables Unhide without hidden sheets and dismisses on Escape', () => {
    expect(item('Unhide').getAttribute('aria-disabled')).toBe('true');
    act(() => item('Unhide').click());
    expect(designer.showUnhideSheet).not.toHaveBeenCalled();
    key('Escape');
    expect(designer.contextMenu).toBeNull();
    expect(host.querySelector('[role="menu"]')).toBeNull();
  });

  it('retains the clicked-tab target for mouse actions', () => {
    act(() => item('Hide').click());
    expect(workbook.getSheet(1).visible()).toBe(0);
    expect(workbook.getSheet(0).visible()).toBe(1);
    expect(designer.contextMenu).toBeNull();
  });

  it('opens the tab position submenu and executes the highlighted choice from the keyboard', () => {
    key('Home');
    for (let index = 0; index < 4; index++) key('ArrowDown');
    key('ArrowRight');
    key('End');
    key('Enter');
    expect(workbook.options.tabStripPosition).toBe(1);
    expect(designer.contextMenu).toBeNull();
  });

  it('uses the theme color name and clicked sheet rather than the swatch RGB', async () => {
    await act(async () => { item('Tab Color').click(); });
    expect(item('Tab Color').getAttribute('aria-expanded')).toBe('true');
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 100)); });
    act(() => {
      const color = item('Accent 1');
      color.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 }));
      expect(designer.contextMenu).not.toBeNull();
      color.click();
    });
    expect(designer.runUndoable).toHaveBeenCalledWith('setSheetTabColor', { sheetName: workbook.getSheet(1).name(), color: 'Accent 1' });
    expect(designer.contextMenu).toBeNull();
  });
});
