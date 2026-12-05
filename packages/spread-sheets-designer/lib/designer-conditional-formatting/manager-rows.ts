import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet, selectionBounds } from '../commands/base.ts';
import { conditionFormatsOf } from '../core-internals.ts';
import { cfRuleTypes, obj, call, numCall } from './rule-access.ts';
import { conditionalRuleDescription } from './rule-description.ts';

/** The manager's "Applies to" text, in the trial's form: `=$A$1:$A$5` (absolute refs). */
const rangeTextOf = (range: {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
}): string => {
  const letters = (col: number): string => {
    let s = '';
    for (let i = col; ;) {
      s = String.fromCharCode(65 + (i % 26)) + s;
      i = Math.floor(i / 26) - 1;
      if (i < 0) return s;
    }
  };
  const right = letters(range.col + Math.max(1, range.colCount) - 1);
  const bottom = range.row + Math.max(1, range.rowCount);
  return range.rowCount <= 1 && range.colCount <= 1
    ? `=$${letters(range.col)}$${range.row + 1}`
    : `=$${letters(range.col)}$${range.row + 1}:$${right}$${bottom}`;
};

/** The manager's rows, read through the public `getRules()`/rule accessors. */
export function conditionalRuleRows(
  designer: Designer,
  scope?: string,
): unknown[] {
  const wanted = String(scope ?? 'selection');
  const wb = designer.getWorkbook();
  /* TASK 149 (enum/cf-manage combo "Show formatting rules for:"): the trial lists every other
   * sheet as "Sheet: <name>"; picking one shows that sheet's rules. */
  const byName = wanted.startsWith('sheet:')
    ? (() => {
        for (let i = 0; i < wb.getSheetCount(); i++)
          if (wb.getSheet(i).name() === wanted.slice(6)) return wb.getSheet(i);
        return null;
      })()
    : null;
  const sheet = byName ?? activeSheet(designer);
  const formats = conditionFormatsOf(sheet);
  const ruleTypes = cfRuleTypes(designer);
  let rows = formats.getRules().map((rule, index) => {
    const view = obj(rule);
    // The dynamic getter returns the rule's rectangular ranges.
    const ranges = (call(view, 'ranges') ?? []) as {
      row: number;
      col: number;
      rowCount: number;
      colCount: number;
    }[];
    const info = conditionalRuleDescription(rule, ruleTypes);
    return {
      index,
      ruleType: numCall(view, 'ruleType', -1),
      description: info.description,
      appliesTo: ranges.map(rangeTextOf).join(', '),
      stopIfTrue: !!call(view, 'stopIfTrue'),
      kind: info.kind,
      style: info.style,
      bounds: ranges,
    };
  });
  if (wanted === 'selection') {
    const selection = selectionBounds(sheet);
    const intersects = rows.filter((row) =>
      (row.bounds ?? []).some(
        (range) =>
          range.row < selection.row + Math.max(1, selection.rowCount) &&
          selection.row < range.row + Math.max(1, range.rowCount) &&
          range.col < selection.col + Math.max(1, selection.colCount) &&
          selection.col < range.col + Math.max(1, range.colCount),
      ),
    );
    // Like the trial, an unfiltered view falls back to the whole sheet when the selection has no rules.
    rows = intersects.length || !rows.length ? intersects : rows;
  }
  return rows;
}
