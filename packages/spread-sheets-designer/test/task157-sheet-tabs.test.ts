// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/*
 * TASK 157 item 2 — sheet tabs, measured on the 19.2.5 trial with real mouse/keyboard
 * (`.probe/t157/k69-tabs-full.mjs`, `k70-tabs-history.mjs`, `k71-history-clear.mjs`,
 * `k72-rename-undo.mjs`, `k75-insert-name.mjs`, `k77-hide-activate.mjs`,
 * `k78/k79-sheet-semantics.mjs`, `k65/k67/k68-tabcolor*`):
 *  * a double-click tab rename records the core `renameSheet` command (trial undo stack
 *    `["renameSheet"]`) and rewrites the cross-sheet references (`Calc!A1 = Base!A1*2` →
 *    `Renamed!A1*2`, still evaluating 42);
 *  * the trial's sheet-tab menu's Insert inserts BEFORE the clicked tab, names the new sheet from
 *    a per-workbook monotonic counter (`Base,Calc,Tail` + Insert-on-Calc -> `Base,Sheet4,Calc,Tail`)
 *    and activates it (k75: identical on both sides);
 *  * the trial's sheet-tab menu ops (Insert / Delete / Hide / Unhide / Move or Copy) CLEAR the
 *    workbook undo stack (k69/k70: a recorded `renameSheet` is gone right after them), while the
 *    equivalent HEADLESS setters keep it (k71: `clearValues` survives `visible()/addSheet()/
 *    removeSheet()/name()` on both sides) — the reset belongs to the Designer actions;
 *  * hiding a tab through the menu activates the next visible sheet to the RIGHT (k77: Base
 *    active + Calc hidden → Tail; hiding Tail or Base → Calc);
 *  * Tab Color picks store the theme name (`"Accent 1"`, tinted cells `"<name> <tint>"`, standard
 *    colors their hex) in the sheet JSON `sheetTabColor` and record `Designer.setSheetTabColor`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { GC } from '@mescius/spread-sheets';
import { applyBuiltin } from '../lib/commands/actions.ts';
import {
  deleteSheetAt,
  hideSheetOfTab,
  insertSheetAt,
} from '../lib/context-menu-items.ts';
import { Designer } from '../lib/designer.ts';
import { stubCanvas2d } from './canvas-stub.js';

function book(): { wb: any } {
  const wb = new GC.Spread.Sheets.Workbook();
  wb.addSheet(1);
  wb.addSheet(2);
  wb.getSheet(0).name('Base');
  wb.getSheet(1).name('Calc');
  wb.getSheet(2).name('Tail');
  wb.getSheet(0).setValue(0, 0, 21);
  wb.getSheet(1).setFormula(0, 0, '=Base!A1*2');
  wb.undoManager().clear();
  return { wb };
}
const names = (wb: any) => wb.sheets.map((s: any) => s.name());
const stack = (wb: any) =>
  wb
    .undoManager()
    .getUndoStack()
    .map((x: any) => x.cmd);
const redo = (wb: any) =>
  wb
    .undoManager()
    .getRedoStack()
    .map((x: any) => x.cmd);
const plainDesigner = (wb: any): any =>
  Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    getWorkbook: () => wb,
    invalidate: () => undefined,
    ensureStructureEditable: () => true,
  });

describe('TASK 157: renameSheet command (trial k69/k72)', () => {
  it('renames through the command, records `renameSheet` and rewrites cross-sheet references', () => {
    const { wb } = book();
    wb.commandManager().execute({
      cmd: 'renameSheet',
      sheetName: 'Base',
      name: 'Renamed',
    });
    expect(wb.getSheet(0).name()).toBe('Renamed');
    expect(wb.getSheet(1).getFormula(0, 0)).toBe('Renamed!A1*2'); // trial: the reference follows the name
    expect(wb.getSheet(1).getValue(0, 0)).toBe(42); // and still evaluates
    expect(stack(wb)).toEqual(['renameSheet']); // trial: the tab rename lands in the undo stack
    expect(wb.undoManager().undo()).toBe(true);
    expect(wb.getSheet(0).name()).toBe('Base');
    expect(wb.getSheet(1).getFormula(0, 0)).toBe('Base!A1*2');
    expect(stack(wb)).toEqual([]);
    expect(redo(wb)).toEqual(['renameSheet']);
  });
  it('refuses an empty name and a duplicate name (no stack entry)', () => {
    const { wb } = book();
    expect(
      wb
        .commandManager()
        .execute({ cmd: 'renameSheet', sheetName: 'Base', name: '' }),
    ).toBe(false);
    expect(
      wb
        .commandManager()
        .execute({ cmd: 'renameSheet', sheetName: 'Base', name: 'Calc' }),
    ).toBe(false);
    expect(wb.getSheet(0).name()).toBe('Base');
    expect(stack(wb)).toEqual([]);
  });
});

describe('TASK 157: the Designer sheet-structure ops clear the undo stack (k69/k70/k75/k77)', () => {
  it('Hide clears the stack and activates the next visible sheet to the right', () => {
    const { wb } = book();
    wb.commandManager().execute({
      cmd: 'renameSheet',
      sheetName: 'Base',
      name: 'Renamed',
    });
    expect(stack(wb)).toEqual(['renameSheet']);
    hideSheetOfTab(wb, wb.getSheetFromName('Calc'));
    expect(wb.getSheet(1).visible()).toBe(0);
    expect(wb.getActiveSheet().name()).toBe('Tail'); // k77 hideMidNonActive: act 2 = Tail
    expect(stack(wb)).toEqual([]);
  });
  it('hiding the LAST (active) tab falls back to the left', () => {
    const { wb } = book();
    wb.setActiveSheetIndex(2);
    hideSheetOfTab(wb, wb.getSheet(2));
    expect(wb.getActiveSheet().name()).toBe('Calc'); // k77 hideLastActive: act 1 = Calc
  });
  it('Insert and Delete from the tab menu clear the stack too', () => {
    const { wb } = book();
    wb.commandManager().execute({
      cmd: 'renameSheet',
      sheetName: 'Base',
      name: 'Renamed',
    });
    insertSheetAt(wb, 1); // clicked Calc (index 1): the trial inserts before it and activates it
    expect(names(wb)).toEqual(['Renamed', 'Sheet4', 'Calc', 'Tail']); // k75 ins1: `Sheet4` on this seed
    expect(wb.getActiveSheet().name()).toBe('Sheet4');
    expect(stack(wb)).toEqual([]);
    wb.commandManager().execute({
      cmd: 'renameSheet',
      sheetName: 'Renamed',
      name: 'Renamed2',
    });
    expect(stack(wb)).toEqual(['renameSheet']);
    deleteSheetAt(wb, 1);
    expect(names(wb)).toEqual(['Renamed2', 'Calc', 'Tail']);
    expect(wb.getActiveSheet().name()).toBe('Calc'); // removeSheet of the active sheet takes the same slot's neighbour
    expect(stack(wb)).toEqual([]);
  });
  it('Move or Copy moves before the chosen sheet (k69 E) and copies with the trial name shape', () => {
    const { wb } = book();
    const d = plainDesigner(wb);
    const submits: ((data: Record<string, unknown>) => void)[] = [];
    d.showDialog = (
      _name: string,
      _data: unknown,
      success: (data: Record<string, unknown>) => void,
    ) => {
      submits.push(success);
    };
    wb.commandManager().execute({
      cmd: 'renameSheet',
      sheetName: 'Base',
      name: 'Renamed',
    });
    expect(stack(wb)).toEqual(['renameSheet']);
    Designer.prototype.showMoveOrCopySheet.call(d, wb.getSheetFromName('Calc'));
    submits[0]({ before: 'Renamed', copy: false });
    expect(names(wb)).toEqual(['Calc', 'Renamed', 'Tail']); // k69 afterMove: "Calc,Renamed,Tail"
    expect(wb.getActiveSheet().name()).toBe('Calc');
    expect(stack(wb)).toEqual([]);
    Designer.prototype.showMoveOrCopySheet.call(d, wb.getSheetFromName('Tail'));
    submits[1]({ before: 'Renamed', copy: true });
    expect(names(wb)).toEqual(['Calc', 'Tail (2)', 'Renamed', 'Tail']); // the copy lands before the chosen sheet
    expect(wb.getActiveSheet().name()).toBe('Tail (2)');
    expect(stack(wb)).toEqual([]);
  });
  it('Unhide (dialog OK) clears the stack', () => {
    const { wb } = book();
    const d = plainDesigner(wb);
    const submits: ((data: Record<string, unknown>) => void)[] = [];
    d.showDialog = (
      _name: string,
      _data: unknown,
      success: (data: Record<string, unknown>) => void,
    ) => {
      submits.push(success);
    };
    wb.getSheet(1).visible(false);
    wb.commandManager().execute({
      cmd: 'renameSheet',
      sheetName: 'Base',
      name: 'Renamed',
    });
    expect(stack(wb)).toEqual(['renameSheet']);
    Designer.prototype.showUnhideSheet.call(d);
    submits[0]({ selected: ['Calc'] });
    expect(wb.getSheet(1).visible()).toBe(1);
    expect(wb.getActiveSheet().name()).toBe('Calc'); // trial: OK jumps to the revealed sheet
    expect(stack(wb)).toEqual([]);
  });
});

describe('TASK 157: Tab Color writes like the trial (k65/k67/k68)', () => {
  // Every mounted designer is destroyed after its test: a live React root would otherwise keep
  // scheduling work after jsdom is torn down ("window is not defined" after the run ended).
  const live: { d: any; host: HTMLElement }[] = [];
  beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true));
  afterEach(async () => {
    try {
      await act(async () => {
        for (const { d, host } of live.splice(0)) {
          d.destroy();
          host.remove();
        }
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });
  async function mounted(): Promise<{ d: any; wb: any }> {
    stubCanvas2d();
    (globalThis as any).ResizeObserver ??= class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    };
    const host = document.createElement('div');
    Object.defineProperties(host, {
      clientWidth: { configurable: true, value: 800 },
      clientHeight: { configurable: true, value: 500 },
    });
    document.body.appendChild(host);
    let d: Designer;
    await act(async () => {
      d = new Designer(host);
      live.push({ d, host });
      await d.waitForDefaultTemplateLoaded();
    });
    const wb = d!.getWorkbook();
    while (wb.getSheetCount() < 3) wb.addSheet(wb.getSheetCount());
    wb.getSheet(0).name('Base');
    wb.getSheet(1).name('Calc');
    wb.getSheet(2).name('Tail');
    wb.undoManager().clear();
    return { d: d!, wb };
  }
  it('stores the theme name, the tinted name and the standard hex, all recorded as Designer.setSheetTabColor', async () => {
    const { d, wb } = await mounted();
    d.runUndoable('setSheetTabColor', { sheetName: 'Base', color: 'Accent 1' }); // the menu swatch path
    expect(wb.getSheet(0).toJSON().sheetTabColor).toBe('Accent 1'); // trial: the JSON key `sheetTabColor`
    d.runUndoable('setSheetTabColor', {
      sheetName: 'Base',
      color: 'Text 1 15',
    });
    expect(wb.getSheet(0).toJSON().sheetTabColor).toBe('Text 1 15');
    d.runUndoable('setSheetTabColor', { sheetName: 'Base', color: '#FF0000' });
    expect(wb.getSheet(0).toJSON().sheetTabColor).toBe('#FF0000');
    expect(stack(wb)).toEqual([
      'Designer.setSheetTabColor',
      'Designer.setSheetTabColor',
      'Designer.setSheetTabColor',
    ]);
    wb.undoManager().undo();
    expect(wb.getSheet(0).toJSON().sheetTabColor).toBe('Text 1 15');
    wb.undoManager().undo();
    expect(wb.getSheet(0).toJSON().sheetTabColor).toBe('Accent 1');
    wb.undoManager().undo();
    expect(wb.getSheet(0).toJSON().sheetTabColor ?? null).toBe(null); // "No Color" clears the key
    expect(redo(wb)).toEqual([
      'Designer.setSheetTabColor',
      'Designer.setSheetTabColor',
      'Designer.setSheetTabColor',
    ]);
  });
  it('No Color (empty value) clears the tab colour option', async () => {
    const { d, wb } = await mounted();
    d.runUndoable('setSheetTabColor', { sheetName: 'Base', color: '#FF0000' });
    expect(wb.getSheet(0).options.sheetTabColor).toBe('#FF0000');
    d.runUndoable('setSheetTabColor', { sheetName: 'Base', color: '' });
    expect(wb.getSheet(0).options.sheetTabColor ?? '').toBe('');
  });
  it('targets the sheet of the clicked tab, not only the active sheet', async () => {
    const { d, wb } = await mounted();
    wb.setActiveSheetIndex(2);
    applyBuiltin(d, 'setSheetTabColor', {
      sheetName: 'Calc',
      color: 'Accent 3',
    });
    expect(wb.getSheet(1).toJSON().sheetTabColor).toBe('Accent 3');
    expect(wb.getSheet(2).toJSON().sheetTabColor ?? null).toBe(null);
  });
});
