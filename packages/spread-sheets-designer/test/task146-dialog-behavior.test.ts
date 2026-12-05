// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 146 dialog BEHAVIOR parity. Reference = the running v19 trial reached by the t146
 * behavior battery (apps/designer-compare `?side=official` vs `?side=ours`, dumps
 * .probe/t146/beh-<case>-<variant>-<side>.json). The dialog hosts are driven with the same
 * callback plumbing the real Designer uses (showDialog data -> OK -> success/valid callbacks);
 * the official core answers exactly like the trial, so the resulting workbook JSON is directly
 * comparable to the battery's `official` dumps.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  applyDataValidation,
  applyHyperlink,
  applyTableCell,
} from '../lib/commands/data-actions.ts';
import {
  showDataValidation,
  showInsertTable,
  showNewName,
  showSort,
} from '../lib/designer-data-dialogs.ts';
import {
  showConfirmPassword,
  showProtectSheet,
} from '../lib/designer-sheet-dialogs.ts';
import { Designer } from '../lib/designer.ts';
import { FindReplaceController } from '../lib/find.ts';
import { applyPageSetupDraft, type PageSetupDraft } from '../lib/page-setup.ts';

interface Opened {
  name: string;
  data: any;
  ok: (data: any) => void;
  error?: (e: any) => void;
  valid?: (data: any) => boolean;
}

function seedWorkbook(): { workbook: any; sheet: any } {
  const workbook = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 4 });
  const names = ['Data', 'Dup', 'Text', 'Names'];
  names.forEach((name, i) => workbook.getSheet(i).name(name));
  const sheet = workbook.getSheet(0);
  const rows = [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
    ['East', 75, 80],
    ['West', 110, 115],
  ];
  rows.forEach((row, r) =>
    row.forEach((value, c) => sheet.setValue(r, c, value)),
  );
  sheet.setActiveCell(1, 1);
  sheet.setSelection(1, 1, 4, 2);
  return { workbook, sheet };
}

function makeDesigner(): {
  d: any;
  sheet: any;
  opened: Opened[];
  boxes: any[];
} {
  const { workbook, sheet } = seedWorkbook();
  const opened: Opened[] = [];
  const boxes: any[] = [];
  const d: any = {
    gc: GC,
    resources: {},
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    dialog: null as any,
    runUndoable: (name: string, args: any) => {
      if (name === 'applyDataValidation') applyDataValidation(d, args.data);
      else if (name === 'applyTable') applyTableCell(d, args.data);
      else if (name === 'applyHyperlink') applyHyperlink(d, args.data);
    },
    showDialog: (
      name: string,
      data: any,
      success: (data: any) => void,
      error: (e: any) => void,
      valid?: (data: any) => boolean,
    ) => {
      const record: Opened = { name, data, ok: success, error, valid };
      opened.push(record);
      d.dialog = { name, data, success, error, valid };
      return record;
    },
    closeDialog: () => {
      d.dialog = null;
    },
    showMessageBox: (text: string, title: string, buttons: number) => {
      boxes.push({ text, title, buttons });
    },
  };
  return { d, sheet, opened, boxes };
}

describe('TASK 146 Sort dialog (battery sort-filter/customSortData)', () => {
  it('opening on a selection that already starts BELOW the region header leaves the selection untouched (cancel stays clean)', () => {
    const { d, sheet, opened } = makeDesigner();
    showSort(d);
    expect(sheet.getSelections()[0]).toMatchObject({
      row: 1,
      col: 1,
      rowCount: 4,
      colCount: 2,
    });
    expect(sheet.getActiveRowIndex()).toBe(1);
    opened[0].error!(new Error('Cancelled'));
  });

  it('opening on a selection that INCLUDES the header row moves it down one row, like the trial (TASK 135 rule kept)', () => {
    const { d, sheet } = makeDesigner();
    sheet.setActiveCell(0, 0);
    sheet.setSelection(0, 0, 5, 3);
    showSort(d);
    expect(sheet.getSelections()[0]).toMatchObject({
      row: 1,
      col: 0,
      rowCount: 4,
      colCount: 3,
    });
  });

  it('OK with a level whose "Sort by" column is unselected does not close the dialog and applies nothing', () => {
    const { d, sheet, opened } = makeDesigner();
    showSort(d);
    const record = opened[0];
    expect(record.valid).toBeDefined();
    const levels = [
      { column: -1, sortOn: 'Values', order: 'Z to A', color: '' },
    ];
    expect(record.valid!({ ...record.data, levels })).toBe(false);
    expect(
      record.valid!({ ...record.data, levels: [{ ...levels[0], column: 0 }] }),
    ).toBe(true);
    const before = JSON.stringify(sheet.toJSON());
    record.ok({ ...record.data, levels });
    expect(JSON.stringify(sheet.toJSON())).toBe(before);
  });
});

describe('TASK 146 Data Validation dialog (battery validation/dataValidation)', () => {
  it('OK with an empty between-pair shows the trial message and keeps the dialog open', () => {
    const { d, opened, boxes } = makeDesigner();
    showDataValidation(d);
    const record = opened[0];
    const data = {
      ...record.data,
      validationType: 'Whole number',
      operator: 6,
      source: '',
      formula2: '',
    };
    expect(record.valid!(data)).toBe(false);
    expect(boxes).toHaveLength(1);
    expect(boxes[0]).toMatchObject({
      text: 'You must enter both a Maximum and a Minimum.',
      title: 'SpreadJS Designer',
      buttons: 1,
    });
    const wb = d.getWorkbook();
    expect(wb.toJSON().sheets.Data.validations).toBeUndefined();
  });

  it('a filled between-pair applies as ONE merged range with numeric bounds and #FF0000 highlight', () => {
    const { d, opened } = makeDesigner();
    showDataValidation(d);
    const record = opened[0];
    expect(record.data.highlightColor).toBe('#FF0000');
    const data = {
      ...record.data,
      validationType: 'Whole number',
      operator: 6,
      source: '1',
      formula2: '10',
    };
    expect(record.valid!(data)).toBe(true);
    record.ok(data);
    const json = d.getWorkbook().toJSON();
    const entry = json.sheets.Data.validations[0];
    expect(entry.ranges).toBe('B2:C5');
    expect(entry.condition.ranges).toEqual([
      { row: 1, col: 1, rowCount: 4, colCount: 2 },
    ]);
    expect(entry.condition.item1.expected).toBe(1);
    expect(entry.condition.item2.expected).toBe(10);
    expect(entry.highlightStyle).toContain('#FF0000');
  });
});

describe('TASK 146 New Name dialog (battery functions/defineName)', () => {
  it('a new name anchors to the selection cell and the bare ref gets the trial dangling `!`', () => {
    const { d, opened } = makeDesigner();
    showNewName(d);
    const record = opened[0];
    expect(record.data.refersTo).toBe('=Data!$B$2:$C$5');
    record.ok({
      ...record.data,
      name: 'Total',
      refersTo: '=$B$2:$C$5',
      scope: 'Workbook',
    });
    const names = d.getWorkbook().toJSON().names;
    expect(names).toHaveLength(1);
    expect(names[0]).toMatchObject({
      name: 'Total',
      formula: '!$B$2:$C$5',
      row: 1,
      col: 1,
    });
  });
});

describe('TASK 146 Create Table dialog (battery table-chart/insertTable)', () => {
  it('OK expands the selection to the whole table and anchors the active cell at its top-left', () => {
    const { d, sheet, opened } = makeDesigner();
    showInsertTable(d);
    const record = opened[0];
    record.ok({ ...record.data, range: '$A$1:$C$5' });
    expect(sheet.getSelections()[0]).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 3,
    });
    expect(sheet.getActiveRowIndex()).toBe(0);
    expect(sheet.getActiveColumnIndex()).toBe(0);
    const table = d.getWorkbook().toJSON().sheets.Data.tables[0];
    expect(table).toMatchObject({
      name: 'Table1',
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 3,
    });
    expect(Object.keys(table)).toContain('reservedElement'); // trial shape: key always present, undefined when unset
    expect(table.reservedElement).toBeUndefined();
  });
});

describe('TASK 146 Hyperlink dialog (battery links-comments/insertHyperLink)', () => {
  it('an empty "Text to display" writes the address into the cell and applies the Hyperlink named style', () => {
    const { d, sheet } = makeDesigner();
    applyHyperlink(d, {
      address: 'https://example.com',
      text: '',
      target: 'blank',
      tooltip: '',
    });
    const cell = sheet.toJSON().data.dataTable[1][1];
    expect(cell.value).toBe('https://example.com');
    expect(cell.hyperlink).toMatchObject({
      url: 'https://example.com',
      linkColor: 'hyperlink',
      visitedLinkColor: 'followedHyperlink',
      drawUnderline: false,
      target: 0,
    });
    expect(cell.style).toMatchObject({ parentName: 'Hyperlink' });
    const named = d.getWorkbook().getNamedStyle('Hyperlink');
    expect(named).toBeTruthy();
    expect(named.foreColor).toBe('hyperlink');
    expect(named.textDecoration).toBe(1);
  });

  it('an explicit display text wins over the address', () => {
    const { d, sheet } = makeDesigner();
    applyHyperlink(d, {
      address: 'https://example.com',
      text: 'Example',
      target: 'blank',
      tooltip: '',
    });
    expect(sheet.getValue(1, 1)).toBe('Example');
  });

  it('the cell style record is SPARSE like the trial (no merged default font, no locked/hidden)', () => {
    // battery `insertHyperLink/ok` official after-state (normalised): the style carries only the
    // default quartet + parentName + the serializer's name/fontForColumnWidth fillers.
    const { d, sheet } = makeDesigner();
    applyHyperlink(d, {
      address: 'https://example.com',
      text: '',
      target: 'blank',
      tooltip: '',
    });
    const style = sheet.toJSON().data.dataTable[1][1].style as Record<
      string,
      unknown
    >;
    const normalized = Object.fromEntries(
      Object.keys(style)
        .sort()
        .map((key) => [key, style[key] ?? null]),
    );
    expect(JSON.stringify(normalized)).toBe(
      JSON.stringify({
        fontForColumnWidth: null,
        hAlign: 3,
        imeMode: 1,
        name: null,
        parentName: 'Hyperlink',
        themeFont: 'Body',
        vAlign: 0,
      }),
    );
  });
});

describe('TASK 146 Page Setup draft (battery page-setup/__pageSetup)', () => {
  const draft = (over: Partial<PageSetupDraft> = {}): PageSetupDraft =>
    ({
      orientation: 1,
      scaling: 'adjust',
      adjust: 50,
      fitWide: '',
      fitTall: '',
      paperName: 'Letter',
      quality: 2,
      firstPage: 'Auto',
      margins: {
        top: 0.75,
        bottom: 0.75,
        left: 0.7,
        right: 0.7,
        header: 0.3,
        footer: 0.3,
      },
      centerH: false,
      centerV: false,
      differentFirstPage: false,
      differentOddAndEvenPages: false,
      header: { left: '', center: '', right: '' },
      footer: { left: '', center: '', right: '' },
      printArea: '',
      repeatRows: '',
      repeatColumns: '',
      printGridlines: false,
      blackAndWhite: false,
      headings: false,
      pageOrder: 1,
      ...over,
    }) as PageSetupDraft;

  it('OK commits pageOrder 1 and the six header/footer section keys; Auto commits firstPageNumber as an explicit null', () => {
    const { sheet } = makeDesigner();
    applyPageSetupDraft(sheet, draft());
    const printInfo = sheet.toJSON().printInfo;
    expect(printInfo.pageOrder).toBe(1);
    // battery `__pageSetup/ok` official after-state: `"firstPageNumber":null` (the untouched sheet keeps the key out).
    expect('firstPageNumber' in printInfo).toBe(true);
    expect(printInfo.firstPageNumber).toBeNull();
    expect(printInfo.pageHeaderFooter.normal.header).toMatchObject({
      left: '',
      center: '',
      right: '',
      leftImage: '',
      centerImage: '',
      rightImage: '',
    });
    expect(printInfo.pageHeaderFooter.normal.footer).toMatchObject({
      left: '',
      center: '',
      right: '',
      leftImage: '',
      centerImage: '',
      rightImage: '',
    });
  });

  it('a typed first page number IS written', () => {
    const { sheet } = makeDesigner();
    applyPageSetupDraft(sheet, draft({ firstPage: '3' }));
    expect(sheet.toJSON().printInfo.firstPageNumber).toBe(3);
  });
});

describe('TASK 146 Replace dialog (battery replace/ok + replace/cancel)', () => {
  it("Replace All stamps the trial's auto-format marker style on each replaced cell", () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(0, 0, 5, 3);
    const controller = new FindReplaceController(d);
    const count = controller.replaceAll({
      searchText: 'West',
      replaceText: 'Ovest',
      within: 'sheet',
      searchOrder: 'rows',
      lookIn: 'values',
      matchCase: false,
      matchExactly: false,
      useWildcards: false,
      ignoreHidden: false,
      results: [],
    } as never);
    expect(count).toBe(1);
    const cell = sheet.toJSON().data.dataTable[4][0];
    expect(cell.value).toBe('Ovest');
    // official after-state: style `{"autoFormatter":{},"fontForColumnWidth":null,"name":null}`
    const style = cell.style as Record<string, unknown>;
    expect(style.autoFormatter).toEqual({});
    expect(Object.keys(style).sort()).toEqual([
      'autoFormatter',
      'fontForColumnWidth',
      'name',
    ]);
  });
});

describe('TASK 146 Protect Sheet confirm chain (battery protectSheet/ok, probes pw3-pw5)', () => {
  const PROTECT = 'protectSheetDialogTemplate';
  const CONFIRM = 'confirmPasswordDialogTemplate';

  function makeChainedDesigner(): {
    d: any;
    sheet: any;
    opened: any[];
    boxes: any[];
  } {
    const base = makeDesigner();
    const d: any = base.d;
    // The real Designer dialog-stack plumbing (`_dialogBelow`, park/restore) driven through the
    // prototype so the test exercises the shipped closeDialog/closeStackedDialog semantics.
    d.dialog = null;
    d._dialogBelow = [];
    d.invalidateNow = () => undefined;
    d.showDialog = (
      name: string,
      data: any,
      success: (data: any) => void,
      error?: (e: any) => void,
      valid?: (data: any) => boolean,
    ) => {
      const entry = {
        name,
        data,
        success,
        error,
        valid,
        nonce: base.opened.length + 1,
      };
      base.opened.push({ name, data, ok: success, error, valid });
      d._dialogBelow = [];
      d.dialog = entry;
    };
    d.showConfirmPassword = (done: (password: string | null) => void) =>
      showConfirmPassword(d, done);
    d.closeStackedDialog = (name: string) =>
      Designer.prototype.closeStackedDialog.call(d, name);
    return { d, sheet: base.sheet, opened: base.opened, boxes: base.boxes };
  }

  it('OK with a password parks Protect Sheet under the Confirm companion; a mismatch restores it with the typed password', () => {
    const { d, opened, boxes } = makeChainedDesigner();
    showProtectSheet(d);
    opened[0].data.password = 'secret';
    Designer.prototype.closeDialog.call(d, PROTECT, true);
    expect(d.dialog.name).toBe(CONFIRM);
    expect(d._dialogBelow.map((e: any) => e.name)).toEqual([PROTECT]); // probe pw4: both open at once
    Designer.prototype.closeDialog.call(d, CONFIRM, true); // companion OK with an empty confirm -> mismatch
    expect(boxes.map((b: any) => b.text)).toContain(
      'Confirmation password is not identical.',
    );
    expect(d.dialog.name).toBe(PROTECT); // restored, not re-created
    expect(d.dialog.data.password).toBe('secret');
    expect(d._dialogBelow).toHaveLength(0);
    expect(d.getWorkbook().getSheet(0).options.isProtected).toBe(false);
  });

  it('Confirm Cancel returns to the open Protect Sheet, which then closes normally', () => {
    const { d, sheet } = makeChainedDesigner();
    showProtectSheet(d);
    d.dialog.data.password = 'secret';
    Designer.prototype.closeDialog.call(d, PROTECT, true);
    Designer.prototype.closeDialog.call(d, CONFIRM, false); // Cancel the companion
    expect(d.dialog.name).toBe(PROTECT);
    expect(d.dialog.data.password).toBe('secret');
    expect(sheet.options.isProtected).toBe(false);
    Designer.prototype.closeDialog.call(d, PROTECT, false); // Cancel Protect too
    expect(d.dialog).toBeNull();
  });

  it('a matching Confirm applies protection and closes BOTH dialogs (isProtected in the JSON)', () => {
    const { d, sheet } = makeChainedDesigner();
    showProtectSheet(d);
    d.dialog.data.password = 'secret';
    Designer.prototype.closeDialog.call(d, PROTECT, true);
    expect(d.dialog.name).toBe(CONFIRM);
    d.dialog.data.password = 'secret';
    Designer.prototype.closeDialog.call(d, CONFIRM, true);
    expect(d.dialog).toBeNull();
    expect(d._dialogBelow).toHaveLength(0);
    expect(sheet.options.isProtected).toBe(true);
    expect(JSON.stringify(sheet.toJSON())).toContain('"isProtected":true');
    expect(JSON.stringify(sheet.toJSON())).not.toContain('secret');
  }, 30_000); // key derivation for a password-protected sheet is deliberately slow
});
