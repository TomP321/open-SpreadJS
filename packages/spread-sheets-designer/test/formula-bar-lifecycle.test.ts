// @vitest-environment jsdom
import { act, createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { FormulaBar } from '../lib/formula-bar.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { extendView } from '../lib/core-internals.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function makeDesigner(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  return {
    getWorkbook: () => workbook,
    getVersion: () => version,
    subscribe: (callback: () => void) => {
      listeners.add(callback);
      return (): void => {
        listeners.delete(callback);
      };
    },
    invalidate: () => {
      version++;
      for (const callback of listeners) callback();
    },
    resources: {},
    _formulaInsertion: null as { text: string; nonce: number } | null,
  };
}

describe('formula bar lifecycle', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof makeDesigner>;
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  const events = GC.Spread.Sheets.Events;
  const input = () =>
    host.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      '.gc-designer-formula-input',
    )!;
  const mount = () =>
    act(() =>
      root.render(
        createElement(
          StrictMode,
          null,
          // Only the workbook store and insertion state of the Designer are needed by the bar.
          createElement(
            DesignerContext.Provider,
            { value: designer as unknown as DesignerApi },
            createElement(FormulaBar),
          ),
        ),
      ),
    );

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    designer = makeDesigner(workbook);
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    vi.restoreAllMocks();
    workbook.destroy();
    host.remove();
  });

  it('subscribes once per mounted bar, mirrors the cell editor and detaches all listeners', () => {
    const bind = vi.spyOn(workbook, 'bind');
    const unbind = vi.spyOn(workbook, 'unbind');
    mount();
    const activeBindings = () =>
      bind.mock.calls.filter(
        ([event, handler]) =>
          !unbind.mock.calls.some(
            ([removedEvent, removedHandler]) =>
              removedEvent === event && removedHandler === handler,
          ),
      );
    const subscribed = activeBindings();
    expect(subscribed.map(([event]) => event)).toEqual([
      events.EditChange,
      events.EditEnded,
      events.SelectionChanged,
      events.ActiveSheetChanged,
      events.ValueChanged,
      events.EnterCell,
      'EnterCellInternal',
      'ActiveSheetChangedInternal',
    ]);
    const sheet = workbook.getActiveSheet();
    act(() => sheet.setActiveCell(15, 2));
    expect(
      host.querySelector<HTMLInputElement>('.gc-name-box-selector')!.value,
    ).toBe('C16');
    vi.spyOn(sheet, 'isEditing').mockReturnValue(true);
    // The core emits this internal event as the cell editor updates its text.
    const emitter = extendView<
      { _emit(event: string, info: { editingText: string }): void },
      object
    >(workbook);
    act(() => emitter._emit(events.EditChange, { editingText: '=SUM(A1:A3)' }));
    expect(input().value).toBe('=SUM(A1:A3)');
    act(() => designer.invalidate());
    expect(input().value).toBe('=SUM(A1:A3)');
    expect(activeBindings()).toEqual(subscribed);
    act(() => root.render(null));
    expect(activeBindings()).toEqual([]);
    mount();
    expect(activeBindings()).toHaveLength(subscribed.length);
  });

  it('refreshes after a workbook reseed and keeps the syntax layer scroll in sync', () => {
    mount();
    const replacement = new GC.Spread.Sheets.Workbook();
    replacement.getActiveSheet().setFormula(0, 0, 'A2+B2');
    try {
      act(() => {
        workbook.fromJSON(replacement.toJSON());
        designer.invalidate();
      });
      expect(input().value).toBe('=A2+B2');
      const layer = host.querySelector<HTMLDivElement>(
        '.gc-designer-formula-color-layer',
      )!;
      input().scrollLeft = 31;
      act(() => designer.invalidate());
      expect(layer.scrollLeft).toBe(31);
    } finally {
      replacement.destroy();
    }
  });

  it('applies a pending function insertion and caret during StrictMode replay, cancelling on detach', async () => {
    designer._formulaInsertion = { text: '=SUM(', nonce: 1 };
    mount();
    await act(async () => {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
    });
    expect(input().value).toBe('=SUM(');
    expect(document.activeElement).toBe(input());
    expect([input().selectionStart, input().selectionEnd]).toEqual([5, 5]);
    const request = vi.spyOn(globalThis, 'requestAnimationFrame');
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame');
    act(() => {
      designer._formulaInsertion = { text: '=AVERAGE(', nonce: 2 };
      designer.invalidate();
    });
    expect(input().value).toBe('=AVERAGE(');
    expect(request).toHaveBeenCalled();
    const lastFrame = request.mock.results.at(-1)?.value;
    act(() => root.render(null));
    expect(cancel).toHaveBeenCalledWith(lastFrame);
  });
});
