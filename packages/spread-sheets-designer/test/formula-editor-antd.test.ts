// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { FormulaEditorPanel } from '../lib/formula-editor-panel.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function fixture(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  const sheet = workbook.getActiveSheet();
  return {
    getWorkbook: () => workbook,
    resources: {},
    subscribe: (cb: () => void) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      listeners.forEach((cb) => cb());
    },
    getSelectionInfo: () => {
      const row = sheet.getActiveRowIndex(),
        col = sheet.getActiveColumnIndex();
      return {
        reference: String.fromCharCode(65 + col) + (row + 1),
        formula: sheet.getFormula(row, col) ?? '',
        value: sheet.getValue(row, col),
        canUndo: false,
        canRedo: false,
      };
    },
    commitFormula: vi.fn(),
  };
}

describe('Ant Design Formula Editor Panel', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  const input = (): HTMLTextAreaElement =>
    host.querySelector('textarea[aria-label="Formula Editor"]')!;
  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    workbook.getActiveSheet().setFormula(0, 0, '1+2');
    designer = fixture(workbook);
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    // Supply the Designer methods consumed by this panel.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(FormulaEditorPanel),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy();
  });

  it('shows the active formula and commits edited text on blur', () => {
    expect(input().value).toBe('=1+2');
    act(() => input().focus());
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        'value',
      )!.set!.call(input(), '=3+4');
      input().dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => input().blur());
    expect(designer.commitFormula).toHaveBeenCalledExactlyOnceWith('=3+4');
    const sheet = workbook.getActiveSheet();
    act(() => {
      sheet.setValue(1, 0, 'next');
      sheet.setActiveCell(1, 0);
      designer.invalidate();
    });
    expect(input().value).toBe('next');
  });

  it('disables editing while a drawing object is selected', () => {
    const sheet = workbook.getActiveSheet();
    const shape = sheet.shapes.add(
      'test shape',
      GC.Spread.Sheets.Shapes.AutoShapeType.rectangle,
      10,
      10,
      30,
      30,
    );
    act(() => {
      shape.isSelected(true);
      designer.invalidate();
    });
    expect(input().disabled).toBe(true);
    act(() => {
      shape.isSelected(false);
      designer.invalidate();
    });
    expect(input().disabled).toBe(false);
  });
});
