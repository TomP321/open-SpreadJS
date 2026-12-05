// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import { DefaultConfig, resolveRibbon } from '../lib/config.ts';
import { englishResources } from '../lib/resources.ts';
import { localizedText } from '../lib/resolve.ts';
import { cellStyleGroups } from '../lib/commands/actions.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
stubCanvas2d();

function fixture(host: HTMLElement, workbook: GC.Spread.Sheets.Workbook) {
  const home = resolveRibbon(DefaultConfig).panels[0];
  const listeners = new Set<() => void>();
  let version = 0;
  return {
    host,
    resources: englishResources,
    getWorkbook: () => workbook,
    getConfig: () => ({ ribbon: [home] }),
    activeTab: home.id,
    getCommand: (name: string) => DefaultConfig.commandMap?.[name],
    getCommandState: () => ({}),
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    executeCommand: vi.fn(),
    showNewTableStyleDialog: vi.fn(),
    showNewCellStyleDialog: vi.fn(),
    showManageCellStatesDialog: vi.fn(),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      listeners.forEach((listener) => listener());
    },
  };
}

describe('Ant Design Table and Cell Styles galleries', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let nonce = 0;
  const show = (command: string): void =>
    act(() => {
      designer.openMenu = {
        command,
        anchor: new DOMRect(10, 90, 36, 20),
        nonce: ++nonce,
        level: 0,
      };
      designer.invalidate();
    });
  const group = (title: string): HTMLElement =>
    host.querySelector(`[role="group"][aria-label="${title}"]`)!;
  const option = (value: string): HTMLButtonElement =>
    host.querySelector(`button[data-value="${value}"]`)!;
  const action = (label: string): HTMLButtonElement =>
    host.querySelector(`button[role="menuitem"][aria-label="${label}"]`)!;
  const press = (element: HTMLElement): void =>
    act(() => {
      element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      element.click();
    });

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    workbook = new GC.Spread.Sheets.Workbook();
    designer = fixture(host, workbook);
    root = createRoot(host);
    // The fixture implements the Designer fields read by RibbonMenu and its galleries.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(RibbonMenu),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy();
    host.remove();
  });

  it('renders all sixty table presets in their original groups and order', () => {
    show('formatTable2');
    for (const [title, count] of [
      ['Light', 21],
      ['Medium', 28],
      ['Dark', 11],
    ] as const) {
      const tiles = [
        ...group(title).querySelectorAll<HTMLButtonElement>(
          'button[role="menuitemradio"]',
        ),
      ];
      expect(tiles.map((tile) => tile.dataset.value)).toEqual(
        Array.from({ length: count }, (_, i) => title.toLowerCase() + (i + 1)),
      );
      expect(tiles.map((tile) => tile.getAttribute('aria-label'))).toEqual(
        Array.from({ length: count }, (_, i) => title + (i + 1)),
      );
      expect(tiles.every((tile) => tile.tabIndex === 0)).toBe(true);
    }
    press(option('dark11'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'formatTableListContent',
      'formatTableListContent',
      'dark11',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('retains custom table theme previews and exact unnormalized payload', () => {
    const custom = new GC.Spread.Sheets.Tables.TableTheme();
    custom.name('My Table');
    workbook.customTableThemes.add(custom);
    show('formatTable2');
    const tile = group('Custom').querySelector<HTMLButtonElement>(
      'button[role="menuitemradio"]',
    )!;
    expect(tile.getAttribute('aria-label')).toBe('My Table');
    expect(tile.querySelector('canvas')).not.toBeNull();
    press(tile);
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'formatTableListContent',
      'formatTableListContent',
      'My Table',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('renders all cell-style groups, localized captions and canonical payloads', () => {
    show('cellStyles');
    for (const entry of cellStyleGroups) {
      const title = localizedText(
        englishResources,
        entry.name,
        'ribbon.cellStyles',
      );
      const tiles = [
        ...group(title).querySelectorAll<HTMLButtonElement>(
          'button[role="menuitem"]',
        ),
      ];
      expect(tiles.map((tile) => tile.dataset.value)).toEqual(
        entry.styles.map((style) => style.value ?? style.name),
      );
      expect(tiles.map((tile) => tile.getAttribute('aria-label'))).toEqual(
        entry.styles.map((style) =>
          localizedText(
            englishResources,
            style.display ?? style.name,
            'ribbon.cellStyles',
          ),
        ),
      );
    }
    press(option('dateRangePicker-cellbutton'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'cellStylesListContent',
      'cellStylesListContent',
      'dateRangePicker-cellbutton',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('previews custom cell formatting and sends the exact named style', () => {
    const custom = new GC.Spread.Sheets.Style();
    custom.name = 'My Cell';
    custom.backColor = '#ff0000';
    workbook.addNamedStyle(custom);
    show('cellStyles');
    const tile = group('Custom').querySelector<HTMLButtonElement>(
      'button[role="menuitem"]',
    )!;
    expect(tile.getAttribute('aria-label')).toBe('My Cell');
    expect(tile.textContent).toBe('My Cell');
    expect(
      tile.querySelector<HTMLElement>('.ant-typography')?.style.background,
    ).toBe('rgb(255, 0, 0)');
    press(tile);
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'cellStylesListContent',
      'cellStylesListContent',
      'My Cell',
    );
    expect(designer.openMenu).toBeNull();
  });

  it.each([
    ['formatTable2', 'New Table Style...', 'showNewTableStyleDialog'],
    ['cellStyles', 'New Cell Style...', 'showNewCellStyleDialog'],
    ['cellStyles', 'Manage Cell States', 'showManageCellStatesDialog'],
  ] as const)(
    'opens %s action %s after dismissing the gallery',
    (command, label, opener) => {
      designer[opener].mockImplementation(() =>
        expect(designer.openMenu).toBeNull(),
      );
      show(command);
      press(action(label));
      expect(designer[opener]).toHaveBeenCalledExactlyOnceWith();
      expect(designer.executeCommand).not.toHaveBeenCalled();
    },
  );

  it('clamps narrow hosts and preserves focus, Escape and outside dismissal', () => {
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 320, 400),
    );
    show('formatTable2');
    const menu = host.querySelector<HTMLElement>('[role="menu"]')!;
    expect(menu.style.maxWidth).toBe('308px');
    expect(menu.style.maxHeight).toBe('264px');
    expect(menu.style.overflowY).toBe('auto');
    act(() => option('light1').focus());
    expect(document.activeElement).toBe(option('light1'));
    act(() =>
      option('light1').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.openMenu).toBeNull();
    show('cellStyles');
    act(() =>
      host.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })),
    );
    expect(designer.openMenu).toBeNull();
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });
});
