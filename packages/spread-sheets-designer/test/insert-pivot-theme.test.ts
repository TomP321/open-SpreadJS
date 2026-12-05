// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  DrawOverlay,
  ShapeFormatPanel,
  FormControlGalleryMenu,
} from '../lib/insert-ui.tsx';
import { PivotItemMenu } from '../lib/pivot-panel.tsx';
import { PivotOptionList } from '../lib/pivot-ui/pivot-option-list.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, DrawTool } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { shapesOf } from '../lib/core-internals.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

const light: ThemeConfig = {
  token: {
    fontFamily: 'serif',
    fontSize: 18,
    colorBgContainer: '#f1f2f3',
    colorBgElevated: '#e1e2e3',
    colorText: '#123456',
    colorBorder: '#112233',
    colorBorderSecondary: '#223344',
    colorPrimary: '#345678',
    colorFillSecondary: 'rgba(12, 34, 56, 0.12)',
    paddingSM: 19,
    borderRadius: 11,
  },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    fontFamily: 'monospace',
    fontSize: 16,
    colorBgContainer: '#202122',
    colorBgElevated: '#303132',
    colorText: '#bcdabc',
    colorBorder: '#556677',
    colorBorderSecondary: '#667788',
    colorPrimary: '#abcdef',
    colorFillSecondary: 'rgba(200, 210, 220, 0.15)',
    paddingSM: 13,
    borderRadius: 7,
  },
};

describe('insert and pivot surfaces inherit consumer tokens', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  beforeEach(() => {
    host = document.createElement('div');
    host.className = 'gc-designer-container';
    host.style.setProperty('--designer-font', 'sans-serif');
    document.body.append(host);
    root = createRoot(host);
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy();
  });
  const fixture = () => ({
    gc: GC,
    resources: englishResources,
    getWorkbook: () => workbook,
    subscribe: () => () => undefined,
    getVersion: () => 0,
    invalidate: vi.fn(),
    activePivot: () => null,
    drawTool: null as DrawTool | null,
  });
  const render = (
    consumerTheme: ThemeConfig,
    designer: object,
    component: ReactNode,
  ) =>
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          // These fixtures implement the Designer API subset consumed by the mounted controls.
          createElement(
            DesignerContext.Provider,
            { value: designer as DesignerApi },
            component,
          ),
        ),
      ),
    );
  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;

  it('updates the shape panel and insert gallery without modifying the selected shape', () => {
    const sheet = workbook.getActiveSheet();
    sheet.shapes.add(
      'shape',
      GC.Spread.Sheets.Shapes.AutoShapeType.rectangle,
      10,
      20,
      30,
      40,
    );
    const shape = shapesOf(sheet).get('shape')!;
    shape.fill({ visible: true, color: '#112233' });
    const designer = {
      ...fixture(),
      _formatShapePanel: 'shape',
      openMenu: null,
      runUndoable: vi.fn(),
    };
    const views = createElement(
      'div',
      null,
      createElement(ShapeFormatPanel),
      createElement(FormControlGalleryMenu),
    );
    render(light, designer, views);
    const panel = find('.gc-format-shape-panel');
    const group = find('[role=group][aria-label="Form Controls"]');
    const tile = group.querySelector<HTMLButtonElement>(
      'button[role=menuitem]',
    )!;
    expect(panel.style.background).toBe('rgb(241, 242, 243)');
    expect(panel.style.padding).toBe('19px');
    expect(panel.style.getPropertyValue('--designer-font')).toBe('serif');
    expect(group.style.getPropertyValue('--designer-font')).toBe('serif');
    render(dark, designer, views);
    expect(find('.gc-format-shape-panel')).toBe(panel);
    expect(panel.style.background).toBe('rgb(32, 33, 34)');
    expect(panel.style.padding).toBe('13px');
    expect(panel.style.borderInlineStart).toBe('1px solid #667788');
    expect(panel.style.getPropertyValue('--designer-font')).toBe('monospace');
    expect(group.style.getPropertyValue('--designer-font')).toBe('monospace');
    expect(shape.fill()).toMatchObject({ color: '#112233', visible: true });
    expect(designer.runUndoable).not.toHaveBeenCalled();
    act(() => tile.click());
    expect(designer.drawTool).toMatchObject({ kind: 'formControl' });
  });

  it('uses the active theme on the draw preview and still completes the drag', () => {
    const onDone = vi.fn();
    const designer = {
      ...fixture(),
      sheetHost: host,
      drawTool: { kind: 'shape', onDone },
    };
    render(light, designer, createElement(DrawOverlay));
    render(dark, designer, createElement(DrawOverlay));
    act(() =>
      find('[data-tool=shape]').dispatchEvent(
        new MouseEvent('pointerdown', {
          bubbles: true,
          button: 0,
          clientX: 20,
          clientY: 30,
        }),
      ),
    );
    const preview = document.querySelector<HTMLElement>(
      '.sheetsmith-draw-preview',
    )!;
    const active = theme.getDesignToken(dark);
    const expected = document.createElement('div').style;
    expected.border = `${active.lineWidth}px dashed ${active.colorPrimary}`;
    expected.background = active.colorFillSecondary;
    expect(preview.style.border).toBe(expected.border);
    expect(preview.style.background).toBe(expected.background);
    act(() =>
      window.dispatchEvent(
        new MouseEvent('pointermove', { clientX: 50, clientY: 70 }),
      ),
    );
    expect(preview.style.width).toBe('30px');
    expect(preview.style.height).toBe('40px');
    act(() =>
      window.dispatchEvent(
        new MouseEvent('pointerup', { clientX: 50, clientY: 70 }),
      ),
    );
    expect(preview.isConnected).toBe(false);
    expect(onDone).toHaveBeenCalledWith(
      expect.objectContaining({ width: 30, height: 40 }),
    );
    expect(designer.drawTool).toBeNull();
  });

  it('retokens the pivot menu and option list while retaining the selected field and option', () => {
    const sheet = workbook.getActiveSheet();
    sheet.name('Data');
    sheet.setArray(0, 0, [
      ['Region', 'Amount'],
      ['North', 10],
      ['South', 20],
    ]);
    sheet.tables.add('Source1', 0, 0, 3, 2);
    const P = GC.Spread.Pivot;
    sheet.pivotTables.add(
      'PivotTable1',
      'Source1',
      8,
      1,
      P.PivotTableLayoutType.compact,
      P.PivotTableThemes.medium2,
    );
    sheet.pivotTables
      .get('PivotTable1')
      .add('Region', 'Region', P.PivotTableFieldType.rowField);
    const target = { fieldName: 'Region', x: 10, y: 20, nonce: 1 };
    const designer = {
      ...fixture(),
      _pivotFieldListName: 'PivotTable1',
      _pivotItemMenu: target,
      executeSpecial: vi.fn(),
    };
    const onSelect = vi.fn();
    const views = createElement(
      'div',
      null,
      createElement(PivotItemMenu),
      createElement(PivotOptionList, {
        label: 'Subtotal',
        options: [{ label: 'Sum', selected: true, onSelect }],
      }),
    );
    render(light, designer, views);
    const menu = find('.gc-designer-pivot-item-menu');
    const list = find('[role=listbox]');
    expect(menu.style.background).toBe('rgb(225, 226, 227)');
    expect(menu.style.getPropertyValue('--designer-font')).toBe('serif');
    expect(list.style.borderRadius).toBe('11px');
    render(dark, designer, views);
    expect(find('.gc-designer-pivot-item-menu')).toBe(menu);
    expect(menu.style.background).toBe('rgb(48, 49, 50)');
    expect(menu.style.getPropertyValue('--designer-font')).toBe('monospace');
    expect(list.style.borderRadius).toBe('7px');
    expect(list.style.border).toBe('1px solid rgb(85, 102, 119)');
    expect(designer._pivotItemMenu).toBe(target);
    const option = find('[role=option]');
    expect(option.getAttribute('aria-selected')).toBe('true');
    const move = [
      ...menu.querySelectorAll<HTMLElement>('[role=menuitem]'),
    ].find((item) => item.textContent === 'Move to Values')!;
    act(() => move.click());
    expect(designer.executeSpecial).toHaveBeenCalledWith(
      'pivotItemToValues',
      null,
    );
    act(() => option.click());
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
