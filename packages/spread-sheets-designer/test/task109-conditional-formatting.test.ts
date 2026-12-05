// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 109: the Conditional Format quick dialogs (Highlight Cells Rules and
 * Top/Bottom Rules items). Reference = the running v19 trial in apps/designer-compare
 * (`?side=official`), measured black-box 2026-11-24: each item opens its OWN small
 * modal (title, one question line, the value editor(s), the "with" preset combo and
 * OK/Cancel), and the rule only appears when the dialog is confirmed. The rule the
 * trial writes is read back through `workbook.toJSON()` (ruleType / operator /
 * formula / ranges / style colours) — those numbers are pinned here.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyBuiltin } from '../lib/commands/actions.ts';
import {
  pickConditionalQuickRuleStyle,
  showQuickConditionalRule,
} from '../lib/designer-conditional-formatting.ts';
import {
  CF_DATE_OCCURRING_OPTIONS,
  CF_QUICK_SPECS,
  CF_QUICK_STYLES,
  quickRuleData,
  quickRuleKind,
} from '../lib/dialogs/CfQuickRuleDialog.tsx';
import { CF_QUICK_RULE_TEMPLATE } from '../lib/dialogs/extra-templates.ts';

interface Recorded {
  name: string;
  data: any;
  ok: (data: any) => void;
  cancel: () => void;
}

function makeDesigner(): { d: any; sheet: any; opened: Recorded[] } {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  const rows = [
    ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
    ['North', 120, 135, 150, 165, 570],
    ['South', 90, 105, 95, 125, 415],
    ['East', 75, 80, 90, 100, 345],
    ['West', 110, 115, 105, 130, 460],
  ];
  rows.forEach((row, r) =>
    row.forEach((value, c) => sheet.setValue(r, c, value)),
  );
  const opened: Recorded[] = [];
  const d: any = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    dialog: null as any,
    opened,
    showDialog: (
      name: string,
      data: any,
      success: (data: any) => void,
      error: () => void,
    ) => {
      const record: Recorded = { name, data, ok: success, cancel: error };
      opened.push(record);
      d.dialog = { name, data, success, error };
      return record;
    },
    closeDialog: () => {
      d.dialog = null;
    },
    showMessageBox: () => undefined,
    executeCommand: () => undefined,
    selection: () => ({ row: 1, col: 1, rowCount: 4, colCount: 5 }),
  };
  d.showQuickConditionalRuleDialog = (kind: string) =>
    showQuickConditionalRule(d, kind as never);
  d.pickConditionalQuickRuleStyle = () => pickConditionalQuickRuleStyle(d);
  sheet.setSelection(1, 1, 4, 5);
  return { d, sheet, opened };
}

/** Confirms the open quick dialog with the field values a user would type. */
const submit = (opened: Recorded[], fields: Record<string, unknown>): void => {
  const last = opened[opened.length - 1];
  last.ok({ ...last.data, ...fields });
};

/** The JSON of the single rule the trial-style flow produced. */
const ruleJson = (workbook: any, index = 0): any => {
  const json = workbook.toJSON();
  const sheets = Array.isArray(json.sheets)
    ? json.sheets
    : Object.values(json.sheets);
  return ((sheets[0].conditionalFormats ?? {}).rules ?? [])[index];
};

describe('Conditional Format quick dialogs (TASK 109)', () => {
  it('maps every gallery command to its own quick rule', () => {
    const expected: Record<string, string> = {
      highlightCellsRulesGreaterThan: 'greaterThan',
      highlightCellsRulesLessThan: 'lessThan',
      highlightCellsRulesBetween: 'between',
      highlightCellsRulesEqualTo: 'equalTo',
      highlightCellsRulesContains: 'textContains',
      highlightCellsRulesDateOccurring: 'dateOccurring',
      highlightCellsRulesDuplicateValues: 'duplicate',
      topBottomRulesTop10: 'top10',
      topBottomRulesTop10Percent: 'top10Percent',
      topBottomRulesBottom10: 'bottom10',
      topBottomRulesBottom10Percent: 'bottom10Percent',
      topBottomRulesAboveAverage: 'aboveAverage',
      topBottomRulesBelowAverage: 'belowAverage',
    };
    const mismatches = Object.entries(expected).filter(
      ([name, kind]) => quickRuleKind(name) !== kind,
    );
    expect(mismatches).toEqual([]);
    expect([...Object.keys(CF_QUICK_SPECS)].sort()).toEqual(
      Object.values(expected).sort(),
    );
  });

  it('opens the trial dialog with its caption instead of the New Formatting Rule dialog', () => {
    const { d, opened, sheet } = makeDesigner();
    applyBuiltin(d, 'highlightCellsRulesGreaterThan');
    expect(opened).toHaveLength(1);
    expect(opened[0].name).toBe(CF_QUICK_RULE_TEMPLATE);
    expect(opened[0].data.kind).toBe('greaterThan');
    /* The trial titles are the menu item without the ellipsis. */
    expect(opened[0].data.dialogTitle).toBe('Greater Than');
    /* The trial pre-fills the value editor with 0 and the first preset. */
    expect(opened[0].data.value1).toBe('0');
    expect(opened[0].data.preset).toBe(0);
    /* Nothing is written before the dialog is confirmed. */
    expect(sheet.conditionalFormats.getRules()).toHaveLength(0);
  });

  it('Greater Than writes the trial rule: cellValue / greaterThan / 100 / pink fill + dark red text', () => {
    const { d, opened, sheet } = makeDesigner();
    showQuickConditionalRule(d, 'greaterThan');
    submit(opened, { value1: '100' });
    const rule = sheet.conditionalFormats.getRules()[0];
    expect(rule.ruleType()).toBe(
      GC.Spread.Sheets.ConditionalFormatting.RuleType.cellValueRule,
    );
    expect(rule.operator()).toBe(
      GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators.greaterThan,
    );
    // TASK 146 battery (cf/highlightCellsRulesGreaterThan, official probe): the trial's quick rule
    // answers `value1()==="=100"` and `formula()==="100"` — the dialog bound is a formula string.
    expect(rule.value1()).toBe('=100');
    expect(rule.formula()).toBe('100');
    const json = ruleJson(d.getWorkbook());
    expect(json.ruleType).toBe(1);
    expect(json.operator).toBe(2);
    /* The trial carries the operand as `formula:"100"` and `value1:"=100"`. */
    expect(Number(String(json.formula ?? json.value1).replace(/^=/, ''))).toBe(
      100,
    );
    expect(json.ranges).toEqual([{ row: 1, col: 1, rowCount: 4, colCount: 5 }]);
    /* Trial-measured preset colours (read from the trial's own rule JSON). */
    expect(json.style).toEqual({ backColor: '#FFB6C1', foreColor: '#8B0000' });
  });

  it('Less Than and Equal To use the trial operators', () => {
    const { d, opened } = makeDesigner();
    showQuickConditionalRule(d, 'lessThan');
    submit(opened, { value1: '100' });
    expect(ruleJson(d.getWorkbook()).operator).toBe(4);
    const second = makeDesigner();
    showQuickConditionalRule(second.d, 'equalTo');
    submit(second.opened, { value1: '120' });
    const json = ruleJson(second.d.getWorkbook());
    expect(json.operator).toBe(0);
    expect(Number(String(json.formula ?? json.value1).replace(/^=/, ''))).toBe(
      120,
    );
  });

  it('Between writes one rule with both operands (trial: between 0 and 200)', () => {
    const { d, opened } = makeDesigner();
    showQuickConditionalRule(d, 'between');
    submit(opened, { value1: '100', value2: '200' });
    const json = ruleJson(d.getWorkbook());
    expect(json.ruleType).toBe(1);
    expect(json.operator).toBe(6);
    expect(Number(String(json.formula ?? json.value1).replace(/^=/, ''))).toBe(
      100,
    );
    expect(Number(String(json.value2).replace(/^=/, ''))).toBe(200);
    expect(
      d.getWorkbook().getActiveSheet().conditionalFormats.getRules(),
    ).toHaveLength(1);
  });

  it('Text That Contains writes a specific-text rule with the typed text', () => {
    const { d, opened } = makeDesigner();
    showQuickConditionalRule(d, 'textContains');
    submit(opened, { value1: 'North' });
    const json = ruleJson(d.getWorkbook());
    expect(json.ruleType).toBe(2);
    expect(json.operator).toBe(0);
    expect(json.text).toBe('North');
  });

  it('A Date Occurring keeps the trial combo order and writes the trial type number', () => {
    expect(CF_DATE_OCCURRING_OPTIONS.map((item) => item.label)).toEqual([
      'Yesterday',
      'Today',
      'Tomorrow',
      'In the last 7 days',
      'Last week',
      'This week',
      'Next week',
      'Last month',
      'This month',
      'Next month',
    ]);
    const { d, opened } = makeDesigner();
    showQuickConditionalRule(d, 'dateOccurring');
    /* The trial defaults to Yesterday, which its JSON stores as type 1. */
    expect(opened[opened.length - 1].data.dateType).toBe(1);
    submit(opened, {});
    const json = ruleJson(d.getWorkbook());
    expect(json.ruleType).toBe(4);
    expect(json.type).toBe(1);
  });

  it('Duplicate Values offers duplicate/unique and writes ruleType 7 / 6', () => {
    const { d, opened } = makeDesigner();
    showQuickConditionalRule(d, 'duplicate');
    submit(opened, { duplicateMode: 'duplicate' });
    expect(ruleJson(d.getWorkbook()).ruleType).toBe(7);
    const second = makeDesigner();
    showQuickConditionalRule(second.d, 'duplicate');
    submit(second.opened, { duplicateMode: 'unique' });
    expect(ruleJson(second.d.getWorkbook()).ruleType).toBe(6);
  });

  it('Top/Bottom Items and % variants write the trial top10 rule shape', () => {
    const cases: [string, number, boolean][] = [
      ['top10', 0, false],
      ['top10Percent', 0, true],
      ['bottom10', 1, false],
      ['bottom10Percent', 1, true],
    ];
    for (const [kind, direction, percent] of cases) {
      const { d, opened } = makeDesigner();
      showQuickConditionalRule(d, kind as never);
      submit(opened, { rank: '3' });
      const json = ruleJson(d.getWorkbook());
      expect(json.ruleType).toBe(5);
      expect(json.type).toBe(direction);
      expect(json.rank).toBe(3);
      expect(!!json.isPercent).toBe(percent);
    }
  });

  it('Above/Below Average write the trial average rule (0 / 1)', () => {
    for (const [kind, type] of [
      ['aboveAverage', 0],
      ['belowAverage', 1],
    ] as const) {
      const { d, opened } = makeDesigner();
      showQuickConditionalRule(d, kind);
      submit(opened, {});
      const json = ruleJson(d.getWorkbook());
      expect(json.ruleType).toBe(8);
      expect(json.type).toBe(type);
    }
  });

  it('the "with" combo holds the trial presets in its order, Custom Format last', () => {
    expect(CF_QUICK_STYLES.map((item) => item.label)).toEqual([
      'Light Red Fill with Dark Red Text',
      'Yellow Fill with Dark Yellow Text',
      'Green Fill with Dark Green Text',
      'Light Red Fill',
      'Red Text',
      'Red Border',
      'Custom Format...',
    ]);
    /* Colours read from the trial's own rules when each preset is picked. */
    expect(CF_QUICK_STYLES[1].style).toEqual({
      backColor: '#F0E68C',
      foreColor: '#BDB76B',
    });
    expect(CF_QUICK_STYLES[2].style).toEqual({
      backColor: '#90EE90',
      foreColor: '#006400',
    });
    expect(CF_QUICK_STYLES[3].style).toEqual({ backColor: '#FFB6C1' });
    expect(CF_QUICK_STYLES[4].style).toEqual({ foreColor: '#8B0000' });
    expect(CF_QUICK_STYLES[5].style).toEqual({
      borderLeft: { style: 1, color: '#8B0000' },
      borderTop: { style: 1, color: '#8B0000' },
      borderRight: { style: 1, color: '#8B0000' },
      borderBottom: { style: 1, color: '#8B0000' },
    });
  });

  it('switching the preset rewrites the rule style like the trial', () => {
    const presets = [
      [0, { backColor: '#FFB6C1', foreColor: '#8B0000' }],
      [3, { backColor: '#FFB6C1' }],
      [4, { foreColor: '#8B0000' }],
    ];
    for (const [preset, style] of presets) {
      const { d, opened } = makeDesigner();
      showQuickConditionalRule(d, 'greaterThan');
      submit(opened, { value1: '100', preset });
      expect(ruleJson(d.getWorkbook()).style).toEqual(style);
    }
    const border = makeDesigner();
    showQuickConditionalRule(border.d, 'greaterThan');
    submit(border.opened, { value1: '100', preset: 5 });
    expect(ruleJson(border.d.getWorkbook()).style.borderLeft).toEqual({
      style: 1,
      color: '#8B0000',
    });
  });

  it('Custom Format... stacks the Format Cells dialog and keeps the picked style', () => {
    const { d, opened } = makeDesigner();
    showQuickConditionalRule(d, 'greaterThan');
    d._conditionalRuleDraft.data.value1 = '100';
    pickConditionalQuickRuleStyle(d);
    const format = opened[opened.length - 1];
    expect(format.name).toBe('formatDialogTemplate');
    format.ok({ ...format.data, fill: { bg: '#00ff00' }, color: '#0000ff' });
    /* Back in the quick dialog with the picked style, then OK commits it. */
    const again = opened[opened.length - 1];
    expect(again.name).toBe(CF_QUICK_RULE_TEMPLATE);
    expect(again.data.style).toEqual(
      expect.objectContaining({ backColor: '#00ff00', foreColor: '#0000ff' }),
    );
    submit(opened, { value1: '100' });
    const style = ruleJson(d.getWorkbook()).style;
    expect(style.backColor).toBe('#00ff00');
    expect(style.foreColor).toBe('#0000ff');
  });

  it('Cancel writes no rule, like the trial', () => {
    const { d, opened, sheet } = makeDesigner();
    showQuickConditionalRule(d, 'between');
    opened[opened.length - 1].cancel();
    expect(sheet.conditionalFormats.getRules()).toHaveLength(0);
    expect(d._conditionalRuleDraft).toBeUndefined();
  });

  it('the dialog specs carry the trial wording of every item', () => {
    expect(CF_QUICK_SPECS.greaterThan.prompt).toBe(
      'Format cells that are GREATER THAN:',
    );
    expect(CF_QUICK_SPECS.between.prompt).toBe(
      'Format cells that are BETWEEN:',
    );
    expect(CF_QUICK_SPECS.textContains.prompt).toBe(
      'Format cells that contain the text:',
    );
    expect(CF_QUICK_SPECS.dateOccurring.prompt).toBe(
      'Format cells that contain a date occurring:',
    );
    expect(CF_QUICK_SPECS.duplicate.prompt).toBe('Format cells that contain:');
    expect(CF_QUICK_SPECS.top10.prompt).toBe(
      'Format cells that rank in the TOP:',
    );
    expect(CF_QUICK_SPECS.bottom10Percent.prompt).toBe(
      'Format cells that rank in the BOTTOM:',
    );
    expect(CF_QUICK_SPECS.aboveAverage.prompt).toBe(
      'Format cells that are ABOVE AVERAGE:',
    );
    expect(CF_QUICK_SPECS.greaterThan.title).toBe('Greater Than');
    expect(CF_QUICK_SPECS.top10Percent.title).toBe('Top 10%');
    expect(CF_QUICK_SPECS.duplicate.title).toBe('Duplicate Values');
  });

  it('defaults match the trial: rank 10, first preset, Yesterday, duplicate', () => {
    const rank = quickRuleData('top10Percent');
    expect(rank.rank).toBe('10');
    expect(rank.preset).toBe(0);
    expect(rank.dialogTitle).toBe('Top 10%');
    expect(quickRuleData('dateOccurring').dateType).toBe(1);
    expect(quickRuleData('duplicate').duplicateMode).toBe('duplicate');
  });
});
