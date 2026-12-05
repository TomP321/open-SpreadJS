// @vitest-environment jsdom
/*
 * TASK 147 — the formula bar's bottom handle (`formula.fbHeight`): dragging the
 * `gc-designer-resize-container-bottom-handle` grows the bar (text box gets `data-expanded`
 * and switches to a wrapping textarea), dragging back collapses it to 22px, and the height
 * survives re-renders on the Designer (the trial's behaviour).
 */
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

function makeDesigner(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  const d: Record<string, unknown> = {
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
      for (const cb of [...listeners]) cb();
    },
    resources: {},
    commitReference: () => undefined,
    commitFormula: () => undefined,
    showMessageBox: () => undefined,
    _formulaInsertion: null,
  };
  return d;
}

describe('formula bar expand handle (battery formula.fbHeight)', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: Record<string, unknown>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook);
    host = document.createElement('div');
    document.body.appendChild(host);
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
    host.remove();
    workbook.destroy?.();
  });

  const handle = () =>
    host.querySelector<HTMLElement>(
      '.gc-designer-resize-container-bottom-handle',
    )!;
  const box = () =>
    host.querySelector<HTMLElement>('.gc-designer-formula-bar-text-box')!;
  const drag = (fromY: number, toY: number): void => {
    act(() => {
      handle().dispatchEvent(
        new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true,
          clientY: fromY,
        }),
      );
    });
    act(() => {
      document.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientY: toY }),
      );
    });
    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    });
  };

  it('dragging the bottom handle down expands to a wrapping textarea; dragging back collapses', () => {
    expect(handle()).toBeTruthy();
    expect(box().getAttribute('data-expanded')).toBeNull(); // 22px single line
    drag(300, 360);
    expect(box().getAttribute('data-expanded')).toBe('true');
    expect(box().querySelector('textarea')).toBeTruthy();
    expect((designer as { _formulaBarHeight?: number })._formulaBarHeight).toBe(
      82,
    ); // height survives on the designer
    drag(360, 240);
    expect(box().getAttribute('data-expanded')).toBeNull();
    expect((designer as { _formulaBarHeight?: number })._formulaBarHeight).toBe(
      22,
    ); // clamps at the minimum
  });
});
