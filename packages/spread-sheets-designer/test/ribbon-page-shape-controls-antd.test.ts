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
import { localizedText, resolveText } from '../lib/resolve.ts';
import { PAPER_ITEMS } from '../lib/page-setup.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function fixture(host: HTMLElement, workbook: GC.Spread.Sheets.Workbook) {
  const listeners = new Set<() => void>();
  let version = 0;
  const home = resolveRibbon(DefaultConfig).panels[0];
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
    _paperTouched: false,
    executeCommand: vi.fn(),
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

describe('Ant Design ribbon Shape Size and Page Setup', () => {
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let nonce = 0;

  const show = (command: string): void =>
    act(() => {
      designer.openMenu = {
        command,
        anchor: new DOMRect(10, 10, 30, 20),
        nonce: ++nonce,
        level: 0,
      };
      designer.invalidate();
    });
  const named = (selector: string, label: string): HTMLElement => {
    const element = [...host.querySelectorAll<HTMLElement>(selector)].find(
      (item) => item.getAttribute('aria-label') === label,
    );
    expect(element, label).toBeDefined();
    return element!;
  };
  const press = (element: HTMLElement): void =>
    act(() => {
      element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      element.click();
    });
  const edit = (label: string, value: string): void => {
    const input = named('input[role="spinbutton"]', label);
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  const shape = (
    name: string,
    width: number,
    height: number,
    selected: boolean,
  ) => {
    const result = workbook
      .getActiveSheet()
      .shapes.add(
        name,
        GC.Spread.Sheets.Shapes.AutoShapeType.rectangle,
        0,
        0,
        width,
        height,
      );
    result.isSelected(selected);
    return result;
  };

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    host = document.createElement('div');
    document.body.append(host);
    designer = fixture(host, workbook);
    root = createRoot(host);
    // The fixture implements the Designer API surface consumed by RibbonMenu.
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
    host.remove();
    workbook.destroy();
  });

  it('edits both dimensions live for selected shapes only, rejecting empty or non-positive values', () => {
    const first = shape('first', 80, 40, true);
    const second = shape('second', 60, 30, true);
    const untouched = shape('untouched', 40, 20, false);
    show('shapeSize');
    expect(named('input[role="spinbutton"]', 'Height')).toHaveProperty(
      'value',
      '40',
    );
    expect(named('input[role="spinbutton"]', 'Width')).toHaveProperty(
      'value',
      '80',
    );
    edit('Height', '50');
    expect([first.height(), second.height(), untouched.height()]).toEqual([
      50, 50, 20,
    ]);
    edit('Width', '100');
    expect([first.width(), second.width(), untouched.width()]).toEqual([
      100, 100, 40,
    ]);
    edit('Width', '');
    edit('Width', '0');
    edit('Width', '-10');
    expect([first.width(), second.width(), untouched.width()]).toEqual([
      100, 100, 40,
    ]);
    expect(designer.openMenu?.command).toBe('shapeSize');
  });

  it('locks the aspect ratio through the native checkbox when changing height or width', () => {
    const selected = shape('selected', 80, 40, true);
    show('shapeSize');
    const checkbox = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    expect(checkbox.closest('label')?.textContent).toContain(
      'Lock aspect ratio',
    );
    press(checkbox);
    expect(checkbox.checked).toBe(true);
    edit('Height', '60');
    expect([selected.width(), selected.height()]).toEqual([120, 60]);
    edit('Width', '50');
    expect([selected.width(), selected.height()]).toEqual([50, 25]);
    act(() =>
      named('input[role="spinbutton"]', 'Width').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.openMenu).toBeNull();
  });

  it('supports the spinner keyboard step and Enter commit without dismissing', () => {
    const selected = shape('keyboard', 80, 40.4, true);
    show('shapeSize');
    const height = named('input[role="spinbutton"]', 'Height');
    act(() => height.focus());
    act(() =>
      height.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          keyCode: 13,
          bubbles: true,
        }),
      ),
    );
    expect(selected.height()).toBe(40);
    act(() =>
      height.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowUp',
          code: 'ArrowUp',
          keyCode: 38,
          bubbles: true,
        }),
      ),
    );
    expect(selected.height()).toBe(41);
    expect(designer.openMenu?.command).toBe('shapeSize');
  });

  it('shows all ten named paper sizes and preserves the initial untouched Letter state', () => {
    show('paperSize');
    const options = [
      ...host.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'),
    ];
    expect(options.map((option) => option.dataset.command)).toEqual(
      PAPER_ITEMS.map((item) => `menu.paperKind.${item.text}`),
    );
    expect(options.map((option) => option.getAttribute('aria-label'))).toEqual(
      PAPER_ITEMS.map(
        (item) =>
          `${localizedText(englishResources, item.text, 'ribbon.papers')} ${item.size}`,
      ),
    );
    expect(host.querySelector('[aria-current="true"]')).toBeNull();
    act(() => {
      designer._paperTouched = true;
      designer.invalidate();
    });
    expect(
      host.querySelector('[aria-current="true"]')?.getAttribute('data-command'),
    ).toBe('menu.paperKind.Letter');
    press(named('button[role="menuitem"]', 'A4 8.27"×11.69"'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'paperKindSelector',
      'paperKindSelector',
      'A4',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('keeps the Custom Margins command separate from the drawn presets', () => {
    show('margins');
    const title = resolveText(
      '${res.ribbon.commands.customMargins}',
      englishResources,
    );
    const custom = named('button[role="menuitem"]', title);
    act(() => custom.focus());
    expect(document.activeElement).toBe(custom);
    press(custom);
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'customMargins',
      'customMargins',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('retains all seven Shape Styles More command buttons and dispatches without closing', () => {
    show('shapeStylesMore');
    const tiles = [
      ...host.querySelectorAll<HTMLButtonElement>('button[data-command]'),
    ];
    expect(tiles.map((tile) => tile.dataset.command)).toEqual(
      [1, 2, 3, 4, 5, 6, 7].map((index) => `ribbon.shapeStyle${index}`),
    );
    press(tiles[2]);
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'shapeStyle3',
      'shapeStyle3',
    );
    expect(designer.openMenu?.command).toBe('shapeStylesMore');
  });
});
