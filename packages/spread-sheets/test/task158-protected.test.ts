// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/*
 * TASK 158 item 4 — editing a protected sheet. Black-box measurements (`.probe/t158/v7-*.json`,
 * both sides of `apps/designer-compare`, real clicks on the sheet-tab context menu):
 *  * typing into a locked cell keeps the value AND raises the trial's alert
 *    "The cell or chart you're trying to change is on a protected sheet. To make a change,
 *     unprotect the sheet." (title "SpreadJS Designer");
 *  * the Delete chord does the same — the trial clears nothing and answers with the alert
 *    (ours used to erase the locked cell silently);
 *  * an unlocked cell (`locked(false)`) still edits normally;
 *  * unprotecting a password-less protection needs no dialog (Designer side, see
 *    `task158-unprotect-no-prompt` below);
 *  * the alert reaches the Designer even on sheets added AFTER the Designer bound its events
 *    (v6 battery `protect_locked`: fresh sheet + protect → typed edit; the per-view hook is
 *    missing there, so the core falls back to the workbook-level `_hooks` one);
 *  * double-clicking a text-bearing floating object announces `ShapeDoubleClickInternal`
 *    (battery `shape_text`), while a chart/picture host (no `text` accessor) stays inert.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook } = GC.Spread.Sheets;

import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

stubCanvas2d();

function protectedSheet() {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  document.body.append(host);
  const workbook = new Workbook(host);
  const sheet = workbook.getActiveSheet();
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  sheet.setValue(0, 0, 'locked');
  sheet.setValue(1, 0, 'open');
  sheet.getCell(1, 0).locked(false);
  sheet.protect();
  const alerts: number[] = [];
  view.protectedCellAlert = (): void => {
    alerts.push(1);
  };
  return { workbook, sheet, view, alerts };
}

/** The real keyboard pipeline: `keydown`/`keypress`/`keyup` on the renderer root. */
const key = (
  view: any,
  init: KeyboardEventInit & { keyCode?: number },
): void => {
  for (const type of ['keydown', 'keypress', 'keyup']) {
    view.root.dispatchEvent(
      new KeyboardEvent(type, {
        bubbles: true,
        cancelable: true,
        ...init,
      }) as KeyboardEvent,
    );
  }
};

describe('protected sheet keeps locked cells (TASK 158)', () => {
  it('Delete on a locked cell keeps the value and raises the trial alert', () => {
    const { sheet, view, alerts } = protectedSheet();
    sheet.setActiveCell(0, 0);
    sheet.setSelection(0, 0, 1, 1);
    key(view, { key: 'Delete', keyCode: 46 });
    expect(sheet.getValue(0, 0)).toBe('locked');
    expect(alerts).toEqual([1]);
  });

  it('Delete on an unlocked cell still clears it (no alert)', () => {
    const { sheet, view, alerts } = protectedSheet();
    sheet.setActiveCell(1, 0);
    sheet.setSelection(1, 0, 1, 1);
    key(view, { key: 'Delete', keyCode: 46 });
    expect(sheet.getValue(1, 0)).toBeNull();
    expect(alerts).toEqual([]);
  });

  it('the clearValues command is a no-op for a fully locked selection', () => {
    const { sheet } = protectedSheet();
    const before = sheet.getValue(0, 0);
    // Through the command manager (what the ribbon Clear ▸ Contents and the Delete chord run).
    (
      sheet.parent as unknown as {
        commandManager(): { execute(command: Record<string, unknown>): void };
      }
    )
      .commandManager()
      .execute({
        cmd: 'clearValues',
        sheetName: sheet.name(),
        ranges: [{ row: 0, col: 0, rowCount: 1, colCount: 1 }],
      } as never);
    expect(sheet.getValue(0, 0)).toBe(before);
  });

  it('`unprotect("")` answers true only when no password was set (the Designer uses it to skip the dialog)', () => {
    const plain = protectedSheet().sheet;
    expect(plain.unprotect('')).toBe(true);
    expect(plain.options.isProtected).toBe(false);

    const host = document.createElement('div');
    Object.defineProperties(host, {
      clientWidth: { configurable: true, value: 400 },
      clientHeight: { configurable: true, value: 300 },
    });
    const workbook = new Workbook(host);
    const sheet = workbook.getActiveSheet();
    sheet.protect('pw');
    expect(sheet.unprotect('')).toBe(false);
    expect(sheet.options.isProtected).toBe(true);
    expect(sheet.unprotect('pw')).toBe(true);
    expect(sheet.options.isProtected).toBe(false);
  });

  it('a sheet added after binding still raises the alert via the workbook `_hooks` fallback (v6 `protect_locked`)', () => {
    const hostEl = document.createElement('div');
    Object.defineProperties(hostEl, {
      clientWidth: { configurable: true, value: 600 },
      clientHeight: { configurable: true, value: 400 },
    });
    document.body.append(hostEl);
    const workbook = new Workbook(hostEl);
    const view = workbook._renderer()!;
    Object.defineProperties(view.root, {
      clientWidth: { configurable: true, value: 600 },
      clientHeight: { configurable: true, value: 400 },
    });
    view.layout();
    workbook.setSheetCount(2);
    const later = workbook.getSheet(1);
    workbook.setActiveSheetIndex(1);
    view.layout();
    later.setValue(0, 0, 'locked');
    later.setActiveCell(0, 0);
    later.setSelection(0, 0, 1, 1);
    later.protect();
    const fired: number[] = [];
    (workbook as unknown as { _hooks: Record<string, unknown> })._hooks = {
      protectedCellAlert: (): void => {
        fired.push(1);
      },
    };
    // No per-view hook was ever installed for this sheet — the fallback must answer.
    key(view, { key: 'Delete', keyCode: 46 });
    expect(later.getValue(0, 0)).toBe('locked');
    expect(fired).toEqual([1]);
    workbook.destroy?.();
  });

  it('double-clicking a text shape host announces ShapeDoubleClickInternal; a chart host does not', () => {
    const hostEl = document.createElement('div');
    Object.defineProperties(hostEl, {
      clientWidth: { configurable: true, value: 600 },
      clientHeight: { configurable: true, value: 400 },
    });
    document.body.append(hostEl);
    const workbook = new Workbook(hostEl);
    const sheet = workbook.getActiveSheet();
    const view = workbook._renderer()!;
    Object.defineProperties(view.root, {
      clientWidth: { configurable: true, value: 600 },
      clientHeight: { configurable: true, value: 400 },
    });
    view.layout();
    sheet.shapes.add('rectangle', 10, 10, 80, 40);
    sheet.charts.add(
      'c1',
      GC.Spread.Sheets.Charts.ChartType.columnClustered,
      10,
      200,
      200,
      120,
    );
    view.schedule();
    view.paint();
    const shape = sheet.shapes.all()[0] as unknown as {
      getHost(): HTMLElement[];
      text(value?: string): unknown;
    };
    const chart = sheet.charts.all()[0] as unknown as {
      getHost(): HTMLElement[];
    };
    expect(shape.getHost().length).toBe(1);
    let count = 0;
    sheet.bind(GC.Spread.Sheets.Events.ShapeDoubleClickInternal, () => {
      count++;
    });
    shape.getHost()[0].dispatchEvent(
      new MouseEvent('dblclick', {
        bubbles: true,
        cancelable: true,
        button: 0,
      }),
    );
    expect(count).toBe(1);
    let chartHost: HTMLElement | undefined;
    try {
      chartHost = chart.getHost()[0];
    } catch {
      /* the trial: getHost throws for charts (v20 probe) — inert by design */
    }
    if (chartHost)
      chartHost.dispatchEvent(
        new MouseEvent('dblclick', {
          bubbles: true,
          cancelable: true,
          button: 0,
        }),
      );
    expect(count).toBe(1); // charts carry no `text` accessor → the trial opens its chart editor, not the shape one
    workbook.destroy?.();
  });
});
