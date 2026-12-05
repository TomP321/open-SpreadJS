/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 149 battery fixes — Data Validation serialization, New Name validation boxes, sortState
 * condition indexes and icon-scale defaults. Every expectation was read from the official trial's
 * `workbook.toJSON()` in the dev battery (apps/designer-compare `?side=official`, battery key cited).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { showNewName } from '../lib/designer-data-dialogs.ts';
import { applyDataValidation } from '../lib/commands/data-actions.ts';
import { applyConditionalRule } from '../lib/designer-conditional-formatting.ts';
import { applySortToSheet } from '../lib/data-engine.ts';

function context(): {
  d: any;
  sheet: any;
  wb: any;
  boxes: { text: string; title: string }[];
} {
  const wb = new GC.Spread.Sheets.Workbook();
  const sheet = wb.getActiveSheet();
  sheet.name('Data');
  const rows = [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
    ['East', 75, 80],
    ['West', 110, 115],
  ];
  rows.forEach((row, r) => row.forEach((v, c) => sheet.setValue(r, c, v)));
  sheet.setActiveCell(1, 1);
  sheet.setSelection(1, 1, 4, 2);
  const boxes: { text: string; title: string }[] = [];
  const d = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    getWorkbook: () => wb,
    invalidate: () => undefined,
    showMessageBox: (text: string, title: string) => {
      boxes.push({ text, title });
    },
  });
  return { d, sheet, wb, boxes };
}
const validationsOf = (wb: any): string =>
  JSON.stringify(wb.toJSON().sheets.Data.validations ?? null);

describe('Data Validation commit parity (ex/dv-settings, ex/dv-error, ex/dv-message, ex/dv-highlight)', () => {
  it('an Any-value validator with only message fields stores no `type` (official omits the default)', () => {
    const { d, wb } = context();
    // The dialog always installs its `#FF0000` highlight default (TASK 146 probe).
    applyDataValidation(d, {
      validationType: 'Any value',
      errorTitle: 'Bad value',
      errorMessage: 'Not a valid whole number',
      highlightColor: '#FF0000',
    });
    const entry = JSON.parse(validationsOf(wb))[0];
    expect(entry.type).toBeUndefined();
    expect(entry.errorTitle).toBe('Bad value');
    expect(entry.errorMessage).toBe('Not a valid whole number');
    expect(entry.highlightStyle).toBe('{"type":0,"color":"#FF0000"}');
  });
  it('a toggled-off alert / chosen error style commits the changed option (ex/dv-error error-toggle, style-Warning, style-Information)', () => {
    const { d, wb } = context();
    applyDataValidation(d, {
      validationType: 'Any value',
      showErrorMessage: false,
    });
    expect(JSON.parse(validationsOf(wb))[0].showErrorMessage).toBe(false);
    applyDataValidation(d, { validationType: 'Any value', errorStyle: 1 });
    expect(JSON.parse(validationsOf(wb))[0].errorStyle).toBe(1);
    applyDataValidation(d, { validationType: 'Any value', errorStyle: 2 });
    expect(JSON.parse(validationsOf(wb))[0].errorStyle).toBe(2);
    applyDataValidation(d, {
      validationType: 'Any value',
      showInputMessage: false,
    });
    expect(JSON.parse(validationsOf(wb))[0].showInputMessage).toBe(false);
  });
  it('the dog-ear highlight stores its default position 0 (ex/dv-highlight-hl-dogear-ok)', () => {
    const { d, wb } = context();
    applyDataValidation(d, {
      validationType: 'Any value',
      highlightType: 1,
      highlightColor: '#FF0000',
    });
    expect(JSON.parse(validationsOf(wb))[0].highlightStyle).toBe(
      '{"type":1,"color":"#FF0000","position":0}',
    );
  });
  it('a typed Date bound is stored as the trial OADate marker (ex/dv-settings-date-pair-ok)', () => {
    const { d, wb } = context();
    // The dialog hands date bounds over as dates (TASK 149 asDate coercion) — operator 6 = between.
    applyDataValidation(d, {
      validationType: 'Date',
      operator: 6,
      formula1: new Date(2026, 0, 1),
      formula2: new Date(2026, 11, 31),
    });
    const entry = JSON.parse(validationsOf(wb))[0];
    const expected1 = entry.condition.item1.expected;
    expect(typeof expected1).toBe('string');
    expect(expected1).toBe('/OADate(46023)/');
    expect(entry.condition.item2.expected).toBe('/OADate(46387)/');
  });
  it('an untouched Any-value OK still REMOVES the validation (TASK 146 probe, kept by TASK 149)', () => {
    const { d, sheet, wb } = context();
    applyDataValidation(d, {
      validationType: 'Whole number',
      operator: 1,
      formula1: 1,
    });
    expect(sheet.getDataValidator(1, 1)).toBeTruthy();
    applyDataValidation(d, { validationType: 'Any value' });
    expect(sheet.getDataValidator(1, 1)).toBeUndefined();
    void wb;
  });
});

describe('New Name validation boxes (ex/new-name empty-name / bad-name / dup-name / bad-ref-ok)', () => {
  const openNew = (
    ctx: ReturnType<typeof context>,
    name: string,
    refersTo: string,
  ): void => {
    let ok: ((data: any) => void) | undefined;
    let validate: ((data: any) => boolean) | undefined;
    ctx.d.showDialog = (
      _name: string,
      _data: any,
      _onOk: any,
      _cancel: any,
      preValidate: any,
    ) => {
      validate = preValidate;
      ok = _onOk;
    };
    showNewName(ctx.d);
    const data = { name, refersTo, scope: 'Workbook', comment: '' };
    if (validate!(data)) ok!(data);
  };
  it('an empty name raises the trial box in the SpreadJS Designer title, keeping the dialog open', () => {
    const ctx = context();
    openNew(ctx, '', '=$B$2');
    expect(ctx.boxes[ctx.boxes.length - 1]).toEqual({
      text: 'The name you entered is not valid.',
      title: 'SpreadJS Designer',
    });
    expect(ctx.wb.toJSON().names ?? []).toEqual([]);
  });
  it('a bad-syntax name raises the wrong-syntax/conflict text', () => {
    const ctx = context();
    openNew(ctx, '1abc', '=$B$2');
    expect(ctx.boxes[ctx.boxes.length - 1].text).toBe(
      'The name you entered is not valid (wrong syntax or conflict with an existing name).',
    );
  });
  it('a duplicate name raises the unique-name text', () => {
    const ctx = context();
    openNew(ctx, 'Total', '=$B$2:$C$5');
    openNew(ctx, 'Total', '=$B$2');
    expect(ctx.boxes[ctx.boxes.length - 1]).toEqual({
      text: 'The name you entered already exists. Enter a unique name.',
      title: 'SpreadJS Designer',
    });
    expect((ctx.wb.toJSON().names ?? []).length).toBe(1);
  });
  it('an unparseable Refer to closes silently and stores nothing', () => {
    const ctx = context();
    openNew(ctx, 'Junk', '=$junk$');
    expect(ctx.boxes.length).toBe(0);
    expect(ctx.wb.toJSON().names ?? []).toEqual([]);
  });
});

describe('Sort state and icon-scale serialization (ex/sort-by-q1-az / sort-by-q2-za, ex/cf-new-scale icons)', () => {
  it('the recorded sortState keeps ABSOLUTE condition indexes (trial: Q1 A→Z index 1, Q2 Z→A index 2)', () => {
    const ctx = context();
    applySortToSheet(
      ctx.sheet as never,
      {
        region: { row: 1, col: 1, rowCount: 4, colCount: 2 },
        hasHeaders: true,
        byRows: true,
        levels: [{ column: 0, order: 'A to Z' }],
      } as never,
    );
    let conditions = (ctx.wb.toJSON().sheets.Data as any).sortState
      .sortConditions;
    expect(conditions).toEqual([{ ascending: true, index: 1 }]);
    applySortToSheet(
      ctx.sheet as never,
      {
        region: { row: 1, col: 1, rowCount: 4, colCount: 2 },
        hasHeaders: true,
        byRows: true,
        levels: [{ column: 1, order: 'Z to A' }],
      } as never,
    );
    conditions = (ctx.wb.toJSON().sheets.Data as any).sortState.sortConditions;
    expect(conditions).toEqual([{ ascending: false, index: 2 }]);
  });
  it('a fresh icon set stores the trial percentile criteria as formula strings (ex/cf-new-scale-icons-ok)', () => {
    const ctx = context();
    applyConditionalRule(ctx.d, { type: 0, valueFormat: 'Icon Sets' });
    const rules = (ctx.wb.toJSON().sheets.Data as any).conditionalFormats.rules;
    expect(rules[0].iconCriteria).toEqual([
      { iconValueType: 4, iconValue: '=33', isGreaterThanOrEqualTo: true },
      { iconValueType: 4, iconValue: '=67', isGreaterThanOrEqualTo: true },
    ]);
  });
  it('the 3-color scale installs the trial defaults #F00/#FF0/#080 with midpoint Percentile 50 (ex/cf-new-scale-3color-ok)', () => {
    const ctx = context();
    applyConditionalRule(ctx.d, { type: 0, valueFormat: '3-Color Scale' });
    const rule = (ctx.wb.toJSON().sheets.Data as any).conditionalFormats
      .rules[0];
    expect(rule.minColor).toBe('#F00');
    expect(rule.midColor).toBe('#FF0');
    expect(rule.maxColor).toBe('#080');
    expect(rule.minType).toBe(1);
    expect(rule.maxType).toBe(2);
    expect(rule.midType).toBe(4);
    expect(rule.midValue).toBe('50');
  });
  it('a typed scale value is stored as a string (ex/cf-new-scale min-number / max-formula-ok)', () => {
    const ctx = context();
    applyConditionalRule(ctx.d, {
      type: 0,
      valueFormat: '2-Color Scale',
      minType: 0,
      minValue: '10',
    });
    let rule = (ctx.wb.toJSON().sheets.Data as any).conditionalFormats.rules[0];
    expect(rule.minType).toBe(0);
    expect(rule.minValue).toBe('10');
    applyConditionalRule(ctx.d, {
      type: 0,
      valueFormat: '2-Color Scale',
      minType: 6,
      minValue: '=MAX(B2:B5)',
    });
    rule = (ctx.wb.toJSON().sheets.Data as any).conditionalFormats.rules[1];
    expect(rule.minType).toBe(6);
    expect(rule.minValue).toBe('=MAX(B2:B5)');
  });
});
