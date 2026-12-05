// @vitest-environment jsdom
/* Name box: shows the active cell reference, and the shape name while a shape
 * is selected (the official shows "S1" after clicking a shape). */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { FormulaBar } from '../lib/app.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

const Shapes = GC.Spread.Sheets.Shapes;

function makeDesigner(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  return {
    getWorkbook: () => workbook,
    subscribe: (cb: () => void) => {
      listeners.add(cb);
      return (): void => {
        listeners.delete(cb);
      };
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      for (const cb of listeners) cb();
    },
    commitReference: () => undefined,
    commitFormula: () => undefined,
    showMessageBox: () => undefined,
    _formulaInsertion: null,
  };
}

describe('name box', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof makeDesigner>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook);
    host = document.createElement('div');
    root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(FormulaBar),
        ),
      ),
    );
  });

  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy?.();
  });

  const nameBox = (): HTMLInputElement =>
    host.querySelector<HTMLInputElement>('.gc-name-box-selector')!;

  it('shows the active cell reference and switches to the shape name on selection', () => {
    const sheet = workbook.getActiveSheet();
    act(() => {
      sheet.setActiveCell(1, 1);
      designer.invalidate();
    }); // B2
    expect(nameBox().value).toBe('B2');
    const shape = sheet.shapes.add(
      'S1',
      Shapes.AutoShapeType.rectangle,
      100,
      100,
      80,
      40,
    );
    act(() => {
      shape.isSelected(true);
      designer.invalidate();
    });
    expect(nameBox().value).toBe('S1');
    act(() => {
      shape.isSelected(false);
      designer.invalidate();
    });
    expect(nameBox().value).toBe('B2');
  });

  it('summarises multi-selection like the trial', () => {
    const sheet = workbook.getActiveSheet();
    const a = sheet.shapes.add(
      'A1-shape',
      Shapes.AutoShapeType.rectangle,
      10,
      10,
      30,
      30,
    );
    const b = sheet.shapes.add(
      'B1-shape',
      Shapes.AutoShapeType.rectangle,
      50,
      50,
      30,
      30,
    );
    act(() => {
      a.isSelected(true);
      b.isSelected(true);
      designer.invalidate();
    });
    expect(nameBox().value).toBe('2 Shapes');
  });

  it('follows a selection move inside one column without a designer re-render (supervisor fix 2026-12-02)', () => {
    const sheet = workbook.getActiveSheet();
    // Only the core event fires (no designer.invalidate): C13 -> C16 are both empty cells, so the
    // formula text does not change and the name box must still follow (it kept "C13" before).
    act(() => {
      sheet.setActiveCell(12, 2);
      sheet.setSelection(12, 2, 1, 1);
      designer.invalidate();
    });
    expect(nameBox().value).toBe('C13');
    // No designer.invalidate(): only what the core raises for the move reaches the formula bar.
    act(() => {
      sheet.setActiveCell(15, 2);
      sheet.setSelection(15, 2, 1, 1);
    });
    expect(nameBox().value).toBe('C16');
  });

  it('focusing the name box selects its whole text (trial `.probe/f159/nb9o.mjs`: selection 0..len right after the click)', () => {
    const sheet = workbook.getActiveSheet();
    act(() => {
      sheet.setActiveCell(7, 5);
      designer.invalidate();
    }); // F8
    const input = nameBox();
    document.body.append(host);
    act(() => {
      input.focus();
    });
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 2]);
    host.remove();
  });
});
