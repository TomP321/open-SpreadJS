/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 111 (round 2): the Cell Styles gallery applies built-in styles the way the trial does —
// by registering a workbook-level named style with the exact official properties (theme tokens,
// Arial/Century fonts, Excel accounting formats, colorless box borders, the trial's `builtInId`)
// and pointing the cell's own style at it through `parentName`.
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyCellStyle } from '../lib/commands/actions.ts';
import { applyTable } from '../lib/commands/data-actions.ts';
import { Designer } from '../lib/designer.ts';

describe('TASK 111: built-in Cell Styles gallery apply', () => {
  let workbook: any, sheet: any, d: any;
  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    sheet = workbook.getActiveSheet();
    d = Object.assign(Object.create(Designer.prototype), {
      gc: GC,
      getWorkbook: () => workbook,
      invalidate: () => undefined,
      showDialog: () => undefined,
    });
    sheet.setSelection(1, 1, 1, 1);
  });

  it('Good registers a workbook named style with the trial builtInId; the cell links via parentName', () => {
    applyCellStyle(d, 'Good');
    const named = workbook.getNamedStyle('Good');
    expect(named).toBeTruthy();
    expect(named.backColor).toBe('#C6EFCE');
    expect(named.foreColor).toBe('#006100');
    expect(named.builtInId).toBe(26);
    expect(sheet.getStyle(1, 1).parentName).toBe('Good');
    expect(sheet.getActualStyle(1, 1).backColor).toBe('#C6EFCE');
  });

  it('the Number Format tiles register the Excel accounting formats', () => {
    applyCellStyle(d, 'Comma');
    applyCellStyle(d, 'Currency');
    expect(workbook.getNamedStyle('Comma').formatter).toBe(
      '_(* #,##0.00_);_(* (#,##0.00);_(* "-"??_);_(@_)',
    );
    expect(workbook.getNamedStyle('Comma').builtInId).toBe(3);
    expect(workbook.getNamedStyle('Currency').formatter).toBe(
      '_($* #,##0.00_);_($* (#,##0.00);_($* "-"??_);_(@_)',
    );
    expect(sheet.getActualStyle(1, 1).formatter).toBe(
      '_($* #,##0.00_);_($* (#,##0.00);_($* "-"??_);_(@_)',
    );
  });

  it('Data And Model + Titles carry Arial/Century fonts, themeFont and colorless box borders', () => {
    applyCellStyle(d, 'Note');
    const note = workbook.getNamedStyle('Note');
    expect(note.fontFamily).toBe('Arial');
    expect(note.fontSize).toBe('14.6667px');
    expect(note.themeFont).toBe('Body');
    // The trial stores the four thin borders without a color (drawn black).
    expect(note.borderTop).toEqual({ style: 1 } as any);
    applyCellStyle(d, 'Title');
    expect(workbook.getNamedStyle('Title').fontFamily).toBe('Century');
    expect(workbook.getNamedStyle('Title').themeFont).toBe('Headings');
  });

  it('builtInId and colorless borders round-trip through workbook JSON', () => {
    applyCellStyle(d, 'Note');
    const styles = (workbook.toJSON() as any).namedStyles || [];
    const note = styles.find((s: any) => s.name === 'Note');
    expect(note).toBeTruthy();
    expect(note.builtInId).toBe(10);
    expect(note.borderTop).toEqual({ style: 1 });
    expect('color' in (note.borderTop || {})).toBe(false);
    // Round-trip: load it back into a fresh workbook.
    const loaded = new GC.Spread.Sheets.Workbook();
    loaded.fromJSON({ namedStyles: [note], sheets: [] } as any);
    const re = loaded.getNamedStyle('Note');
    expect((re as unknown as { builtInId?: number }).builtInId).toBe(10);
    // TASK 157 (`.probe/t157/k1m-namedstyle.mjs`): the trial materialises the colourless gallery
    // border as a LineBorder whose colour reads back `black`; the JSON still omits it.
    expect(re!.borderTop!.color).toBe('black');
    expect(re!.borderTop!.style).toBe(1);
  });

  it('themed tiles keep theme tokens and the trial builtInId scheme', () => {
    applyCellStyle(d, 'Accent1');
    const a1 = workbook.getNamedStyle('Accent1');
    expect(a1.backColor).toBe('Accent 1 0');
    expect(a1.foreColor).toBe('Background 1 0');
    expect(a1.builtInId).toBe(29);
    applyCellStyle(d, '20% - Accent1');
    const t20 = workbook.getNamedStyle('20% - Accent1');
    expect(t20.backColor).toBe('Accent 1 80');
    expect(t20.foreColor).toBe('Text 1 0');
    expect(t20.builtInId).toBe(30);
  });

  it('Normal registers an empty named style (no builtInId) and applies by parentName', () => {
    applyCellStyle(d, 'Normal');
    const normal = workbook.getNamedStyle('Normal');
    expect(normal).toBeTruthy();
    expect(normal.builtInId).toBeUndefined();
    expect(sheet.getStyle(1, 1).parentName).toBe('Normal');
  });

  it('Format as Table gallery applies showResizeHandle:true (the trial serializes it)', () => {
    sheet.setSelection(0, 0, 4, 2);
    applyTable(d, 'light3');
    const table = sheet.tables.all()[0];
    expect(table.showResizeHandle()).toBe(true);
    expect(JSON.stringify(sheet.toJSON().tables)).toContain(
      '"showResizeHandle":true',
    );
  });
});

// New Cell Style... snapshot + Format... round-trip (TASK 111).
import {
  createCustomCellStyle,
  startNewCellStyleFormat,
} from '../lib/designer-dialogs.ts';

describe('TASK 111: New Cell Style snapshot + Format round-trip', () => {
  let workbook: any, sheet: any, d: any;
  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    sheet = workbook.getActiveSheet();
    let open: { name: string; data: any; ok: any; cancel?: any } | null = null;
    d = Object.assign(Object.create(Designer.prototype), {
      gc: GC,
      getWorkbook: () => workbook,
      invalidate: () => undefined,
      newCellStyleDraft: undefined,
      _newCellStyleHandoff: false,
      _newCellStylePendingName: '',
      dialog: null,
      get dialogData() {
        return open?.data;
      },
      showDialog: (name: string, data: any, ok: any, cancel?: any) => {
        open = { name, data, ok, cancel };
        d.dialog = { name, data };
      },
      closeDialog: (name: string) => {
        if (open?.name === name) {
          open.cancel?.(new Error('Cancelled'));
          open = null;
          d.dialog = null;
        }
      },
      runUndoable: (cmd: string, args: any) => {
        void cmd;
        void args;
      },
      showFormatCells: () => undefined,
    });
    sheet.setSelection(1, 1, 1, 1);
  });

  it('an unstyled active cell yields the trial normalized snapshot (font pt, General, defaults)', () => {
    createCustomCellStyle(d, 'Plain');
    const style = workbook.getNamedStyle('Plain');
    expect(style.formatter).toBe('General');
    expect(style.fontSize).toBe('11pt');
    expect(style.fontFamily).toBe('Calibri');
    expect(style.backColor).toBe('');
    expect(style.foreColor).toBe('#000000');
    const json: any = (workbook.toJSON() as any).namedStyles.find(
      (s: any) => s.name === 'Plain',
    );
    expect('themeFont' in json).toBe(false);
    expect('imeMode' in json).toBe(false);
    expect(json.fontSize).toBe('11pt');
    expect(json.fontStyle).toBeNull();
    expect(json.fontWeight).toBeNull();
    expect(json.font).toContain('11pt Calibri');
    expect(json.formatter).toBe('General');
  });

  it('the Format... draft round-trip records the edit on the named style and leaves the cell clean', () => {
    // Format... seeds a draft; a formatter edit applied to it via applyFormatCells, then OK uses it.
    const draft = new GC.Spread.Sheets.Style();
    (draft as any).formatter = '0.000';
    (draft as any).backColor = '#ff0000';
    d.newCellStyleDraft = draft;
    createCustomCellStyle(d, 'Edited');
    const created = workbook.getNamedStyle('Edited');
    expect(created.formatter).toBe('0.000');
    expect(created.backColor).toBe('#FF0000');
    expect(d.newCellStyleDraft).toBeUndefined();
    // Nothing was written to the active cell.
    expect(sheet.getActualStyle(1, 1).formatter).toBeUndefined();
  });

  it('startNewCellStyleFormat seeds the draft from the active cell and defers creation', () => {
    sheet
      .getRange(1, 1)
      .setStyle(
        new GC.Spread.Sheets.Style(
          undefined,
          undefined,
          undefined,
          undefined,
          'bold 12pt Arial',
        ),
      );
    startNewCellStyleFormat(d);
    expect(d.newCellStyleDraft).toBeTruthy();
    expect(d._newCellStyleHandoff).toBe(true);
    expect(workbook.getNamedStyle('Style 1')).toBeFalsy(); // not created yet
  });
});
