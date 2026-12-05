// @vitest-environment jsdom
/*
 * TASK 160 (TASK 158 residual close) — the Text-to-Columns wizard previews are CANVAS-painted
 * on the trial (probe `t2c-official-dom.json`: the step-1 host `text-to-column-step1-preview`
 * and the step-2 grid are canvas hosts whose innerText exposes no preview text nodes). Ours
 * now paints both steps on canvases (dialogs/DataDialogs.tsx); this test pins the DOM shape:
 * a canvas per preview step and NO preview text in the DOM on either wizard step.
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import {
  TextToColumnsWizard,
  textToColumnsDataFromSelection,
} from '../lib/dialogs/DataDialogs.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

describe('Text-to-Columns wizard previews are canvases (trial parity)', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: Record<string, unknown>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    const sheet = workbook.getActiveSheet();
    const rows = [
      ['Region', 'Q1'],
      ['North', '120;35'],
      ['South', '90;40'],
    ];
    rows.forEach((row, r) =>
      row.forEach((value, c) => sheet.setValue(r + 1, c, value)),
    );
    sheet.setSelection(1, 0, 3, 2);
    designer = {
      getWorkbook: () => workbook,
      subscribe: () => (): void => undefined,
      getVersion: () => 0,
      invalidate: () => undefined,
      resources: {},
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy?.();
  });

  const render = (data: Record<string, unknown>): void => {
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(TextToColumnsWizard, {
            designer: designer as never,
            data: data as never,
            update: () => undefined,
          }),
        ),
      ),
    );
  };

  it('step 1: the preview of selected data is a canvas host without DOM preview text', () => {
    const data = textToColumnsDataFromSelection(designer as never) as Record<
      string,
      unknown
    >;
    render({ ...data, step: 1 });
    const preview = host.querySelector(
      '.gc-t2c-preview.text-to-column-step1-preview',
    );
    expect(preview, 'step-1 preview host class (trial name)').toBeTruthy();
    expect(
      preview!.querySelector('canvas.gc-t2c-preview-canvas'),
      'canvas inside the preview host',
    ).toBeTruthy();
    const text = preview!.textContent || '';
    for (const value of ['Region', 'North', '120;35'])
      expect(
        text.includes(value),
        `preview DOM must not carry ${value} (trial paints it)`,
      ).toBe(false);
  });

  it('step 2 (delimited): the field grid is canvas-painted without DOM field text', () => {
    const data = textToColumnsDataFromSelection(designer as never) as Record<
      string,
      unknown
    >;
    render({
      ...data,
      step: 2,
      mode: 'Delimited',
      delimiters: {
        tab: false,
        semicolon: true,
        comma: false,
        space: false,
        other: '',
      },
      selectedColumn: 0,
    });
    const grid = host.querySelector('.gc-t2c-grid');
    expect(grid, 'step-2 grid host').toBeTruthy();
    expect(
      grid!.querySelector('canvas.gc-t2c-preview-canvas'),
      'grid painted on a canvas',
    ).toBeTruthy();
    const text = grid!.textContent || '';
    expect(text.includes('120'), 'no DOM text in the grid').toBe(false);
  });

  it('step 2 (fixed width): the ruler lines are canvas-painted without DOM preview text', () => {
    const data = textToColumnsDataFromSelection(designer as never) as Record<
      string,
      unknown
    >;
    render({
      ...data,
      step: 2,
      mode: 'Fixed width',
      breaks: [6],
      selectedColumn: 0,
    });
    const fixed = host.querySelector('[data-testid="fixed-width-preview"]');
    expect(fixed, 'fixed-width ruler host').toBeTruthy();
    expect(fixed!.querySelector('canvas.gc-t2c-preview-canvas')).toBeTruthy();
    expect(
      (fixed!.textContent || '').includes('120'),
      'no DOM text on the ruler',
    ).toBe(false);
  });
});
