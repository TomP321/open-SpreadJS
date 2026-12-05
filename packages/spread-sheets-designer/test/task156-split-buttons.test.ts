// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 156 item 2 (`.probe/t156/splitall.mjs`, `flyprobe.mjs`, `dbg-undo.mjs`, `dbg-cf.mjs`):
 * clicking the MAIN half of a ribbon split button runs the trial's default command — Border
 * applies the thin bottom border, Merge & Center merges + centers, Fill applies Fill Down,
 * Clear applies Clear All, AutoSum sums, Data Validation / Template Design Mode execute too;
 * a split inside an open group flyout STACKS its popup (the flyout stays open); and Ctrl+Z /
 * Ctrl+Y undo even when focus sits on a ribbon button (the grid path keeps priority).
 * Every expectation is the trial's recorded behaviour.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';

import { designerKeyChord, openRibbonMenu } from '../lib/app-helpers.ts';
import { chartPreviewEnabled } from '../lib/commands/insert.ts';

const S = GC.Spread.Sheets as any;

function makeDesigner(): any {
  const workbook = new S.Workbook();
  const sheet = workbook.getActiveSheet();
  sheet.name('Data');
  sheet.setArray(0, 0, [
    ['A1', 'B1', 'C1'],
    ['A2', 12, 20],
    ['A3', 8, 30],
  ]);
  sheet.setActiveCell(1, 1);
  sheet.setSelection(1, 1, 2, 2, S.SheetArea.user);
  const d = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    resources: {},
    showDialog: () => undefined,
    openMenu: null as any,
    _menuOwner: null,
    _menuToggleClosedByPress: false,
  };
  return d;
}

/** Run a command exactly like the ribbon main-half click (`executeCommand(name, name)`). */
async function ribbonExecute(d: any, name: string): Promise<void> {
  const { applyBuiltin } = await import('../lib/commands/actions.ts');
  applyBuiltin(d, name, { propertyName: name });
  d.invalidate();
}

describe('TASK 156: split-button main halves (trial parity)', () => {
  let d: any;
  let sheet: any;
  beforeEach(() => {
    d = makeDesigner();
    sheet = d.getWorkbook().getActiveSheet();
  });

  it('bottomBorder writes the thin bottom border on the range edge (trial main click)', async () => {
    await ribbonExecute(d, 'bottomBorder');
    expect(sheet.getStyle(2, 1)!.borderBottom!.style).toBe(1);
    expect(sheet.getStyle(2, 2)!.borderBottom!.style).toBe(1);
    expect(sheet.getStyle(1, 1)?.borderBottom).toBeFalsy();
  });

  it('mergeCenterButton merges the selection and centers the anchor (trial main click)', async () => {
    await ribbonExecute(d, 'mergeCenterButton');
    const span = sheet.getSpan(1, 1);
    expect([span.rowCount, span.colCount]).toEqual([2, 2]);
    expect(sheet.getStyle(1, 1)!.hAlign).toBe(1);
  });

  it('the fill main runs Fill Down and the clear main runs Clear All (trial main clicks)', async () => {
    await ribbonExecute(d, 'editingFillDown');
    expect(sheet.getValue(2, 1)).toBe(12);
    expect(sheet.getValue(2, 2)).toBe(20);
    d = makeDesigner();
    sheet = d.getWorkbook().getActiveSheet();
    await ribbonExecute(d, 'clearAll');
    expect(sheet.getValue(1, 1)).toBeNull();
    expect(sheet.getValue(0, 0)).toBe('A1');
  });
});

describe('TASK 156: group-flyout popup stacking (openRibbonMenu keepParent)', () => {
  it('keepParent chains the new popup behind the open group flyout', () => {
    const d = makeDesigner();
    const rect = { left: 10, top: 20, bottom: 36 } as DOMRect;
    openRibbonMenu(d as never, 'group:Home:Styles', rect, null);
    const flyout = d.openMenu;
    expect(flyout.command).toBe('group:Home:Styles');
    openRibbonMenu(d as never, 'cellsInsert', rect, null, true);
    expect(d.openMenu.command).toBe('cellsInsert');
    expect(d.openMenu.parent).toBe(flyout);
  });

  it('without keepParent the menu replaces the open one (trial: only one root popup)', () => {
    const d = makeDesigner();
    const rect = { left: 10, top: 20, bottom: 36 } as DOMRect;
    openRibbonMenu(d as never, 'border', rect, null);
    openRibbonMenu(d as never, 'mergeCenter', rect, null);
    expect(d.openMenu.command).toBe('mergeCenter');
    expect(d.openMenu.parent).toBeUndefined();
  });
});

describe('TASK 156: Ctrl+Z / Ctrl+Y designer-level undo chords', () => {
  interface Rec {
    calls: string[];
    designer: any;
  }
  function chordDesigner(): Rec {
    const calls: string[] = [];
    const designer = {
      executeCommand: (name: string) => calls.push(`executeCommand:${name}`),
      getCommandState: () => ({ checked: false }),
      invalidate: () => calls.push('invalidate'),
    };
    return { calls, designer };
  }
  const key = (
    k: string,
    opts: Partial<KeyboardEventInit> = {},
  ): KeyboardEvent =>
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
      ...opts,
    });

  it('Ctrl+Z with focus outside the grid runs the undo command', () => {
    const { calls, designer } = chordDesigner();
    expect(designerKeyChord(designer, key('z'))).toBe(true);
    expect(calls).toEqual(['executeCommand:undo', 'invalidate']);
  });

  it('Ctrl+Y runs redo, and a chord the grid already consumed is not executed twice', () => {
    const a = chordDesigner();
    expect(designerKeyChord(a.designer, key('y'))).toBe(true);
    expect(a.calls).toEqual(['executeCommand:redo', 'invalidate']);
    const b = chordDesigner();
    const event = key('Z');
    event.preventDefault(); // the core grid handled it (and did the undo)
    designerKeyChord(b.designer, event);
    expect(b.calls).toEqual([]);
  });
});

describe('TASK 156: chart-preview enable rule (empty string counts as a value)', () => {
  it('multi-cell selections and a stored "" cell enable; a truly empty cell does not', () => {
    const workbook = new S.Workbook();
    const sheet = workbook.getActiveSheet();
    sheet.setActiveCell(0, 0);
    sheet.setSelection(0, 0, 1, 1, S.SheetArea.user);
    expect(chartPreviewEnabled(sheet as never)).toBe(false);
    sheet.setValue(0, 0, '');
    expect(chartPreviewEnabled(sheet as never)).toBe(true);
    sheet.setValue(0, 0, null as never);
    sheet.setSelection(0, 0, 2, 2, S.SheetArea.user);
    expect(chartPreviewEnabled(sheet as never)).toBe(true);
  });
});
