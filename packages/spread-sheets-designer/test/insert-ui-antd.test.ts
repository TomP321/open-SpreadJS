// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  DrawOverlay,
  FormControlGalleryMenu,
  ShapeFormatPanel,
  ShapeGalleryMenu,
  SparklineGalleryMenu,
} from '../lib/insert-ui.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, DrawTool } from '../lib/designer-api.ts';
import {
  applyInsertAction,
  formControls,
  shapeGalleryGroups,
  sparklineGroups,
} from '../lib/commands/insert.ts';
import { shapeGalleryLabels } from '../lib/commands/insert-shape-names.ts';
import { englishResources } from '../lib/resources.ts';
import { localizedText, resolveText } from '../lib/resolve.ts';
import { shapesOf } from '../lib/core-internals.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function fixture(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  const designer = {
    gc: GC,
    resources: englishResources,
    getWorkbook: () => workbook,
    openMenu: { command: 'insertShape' } as { command: string } | null,
    drawTool: null as DrawTool | null,
    _formatShapePanel: 'shape' as string | null,
    subscribe: (callback: () => void) => {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      listeners.forEach((callback) => callback());
    },
    executeCommand: vi.fn(),
    runUndoable: vi.fn((command: string, data: Record<string, unknown>) => {
      // The fixture provides precisely the API used by this view and the real insert action.
      applyInsertAction(designer as unknown as DesignerApi, command, data);
      designer.invalidate();
    }),
  };
  return designer;
}

describe('Ant Design insert surfaces', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  const render = (node: React.ReactNode): void => {
    // The fixture implements only the Designer methods consumed by these views.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          node,
        ),
      ),
    );
  };
  const named = (
    selector: string,
    name: string,
    scope: ParentNode = host,
  ): HTMLElement => {
    const element = [...scope.querySelectorAll<HTMLElement>(selector)].find(
      (item) =>
        item.getAttribute('aria-label') === name ||
        item.textContent?.trim() === name,
    );
    expect(element, name).toBeDefined();
    return element!;
  };
  const edit = (name: string, value: string): void => {
    const input = named('input', name);
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = fixture(workbook);
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy();
  });

  it('renders all shape presets in order with their resource names and starts the requested draw tool', () => {
    render(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(ShapeGalleryMenu),
        React.createElement(DrawOverlay),
      ),
    );
    const buttons = [...host.querySelectorAll('button[role="menuitem"]')];
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(
      shapeGalleryGroups.flatMap((group) =>
        group.items.map((item) =>
          resolveText(shapeGalleryLabels[item.id], englishResources),
        ),
      ),
    );
    act(() =>
      named(
        'button[role="menuitem"]',
        resolveText(shapeGalleryLabels.endArrowHeadStraight, englishResources),
      ).click(),
    );
    expect(designer.drawTool).toEqual({
      kind: 'shape',
      galleryId: 'endArrowHeadStraight',
    });
    expect(designer.openMenu).toBeNull();
    expect(host.querySelector('[data-tool="shape"]')).not.toBeNull();
    act(() =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.drawTool).toBeNull();
    expect(host.querySelector('[data-tool="shape"]')).toBeNull();
  });

  it('renders and dispatches sparkline commands in their original order', () => {
    render(React.createElement(SparklineGalleryMenu));
    const buttons = [
      ...host.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'),
    ];
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(
      sparklineGroups.flatMap((group) =>
        group.items.map((item) => resolveText(item.title, englishResources)),
      ),
    );
    act(() => buttons[1].click());
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'sparklinesAreaSparkline',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('starts placing the selected form control, preserving the control id', () => {
    render(React.createElement(FormControlGalleryMenu));
    const buttons = [
      ...host.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'),
    ];
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(
      formControls.map((control) =>
        localizedText(englishResources, control.label, 'ribbon.galleries'),
      ),
    );
    act(() => buttons[2].click());
    expect(designer.drawTool).toEqual({
      kind: 'formControl',
      controlId: 'checkbox',
    });
    expect(designer.openMenu).toBeNull();
  });

  it('edits shape position, rotation and text through the same undoable command', () => {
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
    render(React.createElement(ShapeFormatPanel));
    expect(
      named('[role="tab"]', 'Shape Options').getAttribute('aria-selected'),
    ).toBe('true');
    expect(
      named('[role="tab"]', 'Text Options').getAttribute('aria-disabled'),
    ).toBe('true');
    edit('Position X', '42');
    expect(designer.runUndoable).toHaveBeenLastCalledWith('applyShapeStyle', {
      data: { name: 'shape', position: { x: 42 } },
    });
    expect(shape.x()).toBe(42);
    edit('Rotation', '90');
    expect(shape.rotation()).toBe(90);
    edit('Text', 'Label');
    expect(shape.text()).toBe('Label');
    act(() => named('button', 'Close').click());
    expect(designer._formatShapePanel).toBeNull();
    expect(host.querySelector('[role="complementary"]')).toBeNull();
  });

  it('edits fill visibility and transparency without dropping existing attributes', async () => {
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
    shape.fill({ visible: true, color: '#112233', transparency: 10 });
    render(React.createElement(ShapeFormatPanel));
    edit('Transparency', '25');
    expect(shape.fill()).toMatchObject({
      visible: true,
      color: '#112233',
      transparency: 25,
    });
    await act(async () =>
      named('[role="combobox"]', 'Fill').dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true }),
      ),
    );
    await act(async () =>
      named('[role="option"]', 'No fill', document).click(),
    );
    expect(shape.fill()).toMatchObject({
      visible: false,
      color: '#112233',
      transparency: 25,
    });
    expect(host.querySelector('button[aria-label="Fill: Color"]')).toBeNull();
  });

  it('edits line visibility and width without dropping existing attributes', async () => {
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
    shape.line({ visible: true, color: '#445566', width: 2, dash: 1 });
    render(React.createElement(ShapeFormatPanel));
    edit('Width', '3.5');
    expect(shape.line()).toMatchObject({
      visible: true,
      color: '#445566',
      width: 3.5,
      dash: 1,
    });
    await act(async () =>
      named('[role="combobox"]', 'Border').dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true }),
      ),
    );
    await act(async () =>
      named('[role="option"]', 'No line', document).click(),
    );
    expect(shape.line()).toMatchObject({
      visible: false,
      color: '#445566',
      width: 3.5,
      dash: 1,
    });
    expect(host.querySelector('button[aria-label="Line: Color"]')).toBeNull();
  });

  it('applies a color chosen in the fill picker while preserving transparency', async () => {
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
    shape.fill({ visible: true, color: '#112233', transparency: 10 });
    render(React.createElement(ShapeFormatPanel));
    await act(async () => named('button', 'Fill: Color').click());
    // The hex editor is in the ColorPicker portal; identify it by its current RGB value.
    const hex = [...document.querySelectorAll<HTMLInputElement>('input')].find(
      (input) => input.value.toLowerCase().replace('#', '') === '112233',
    );
    expect(hex).toBeDefined();
    act(() => {
      hex!.focus();
      const value = hex!.value.startsWith('#') ? '#abcdef' : 'abcdef';
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(hex, value);
      hex!.dispatchEvent(new Event('input', { bubbles: true }));
      hex!.blur();
    });
    expect(shape.fill()).toMatchObject({
      visible: true,
      color: '#abcdef',
      transparency: 10,
    });
  });
});
