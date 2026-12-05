import type { DesignerApi as Designer } from '../../designer-api.ts';
import { conditionFormatsOf, conditionRulesOf } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function applyConditional(d: Designer, kind: string): void {
  const sheet = activeSheet(d);
  const GC = d.gc;
  const style = new GC.Spread.Sheets.Style();
  style.backColor = '#ffc7ce';
  style.foreColor = '#9c0006';
  const ranges = activeRanges(sheet).map(
    (range) =>
      new GC.Spread.Sheets.Range(
        Math.max(0, range.row),
        Math.max(0, range.col),
        range.rowCount < 0 ? sheet.getRowCount() : range.rowCount,
        range.colCount < 0 ? sheet.getColumnCount() : range.colCount,
      ),
  );
  const cf = conditionRulesOf(sheet);
  switch (kind) {
    case 'greater':
      cf.addCellValueRule(2, 0, null, style, ranges);
      break;
    case 'less':
      cf.addCellValueRule(4, 0, null, style, ranges);
      break;
    case 'between':
      cf.addCellValueRule(6, 0, 100, style, ranges);
      break;
    case 'equal':
      cf.addCellValueRule(0, 0, null, style, ranges);
      break;
    case 'contains':
      cf.addSpecificTextRule(0, 'text', style, ranges);
      break;
    case 'date':
      cf.addDateOccurringRule(0, style, ranges);
      break;
    case 'duplicate':
      cf.addDuplicateRule(style, ranges);
      break;
    case 'unique':
      cf.addUniqueRule(style, ranges);
      break;
    case 'top':
      cf.addTop10Rule(0, 10, style, ranges);
      break;
    case 'topPercent':
      cf.addTop10Rule(0, 10, style, ranges, true);
      break;
    case 'bottom':
      cf.addTop10Rule(1, 10, style, ranges);
      break;
    case 'bottomPercent':
      cf.addTop10Rule(1, 10, style, ranges, true);
      break;
    case 'aboveAverage':
      cf.addAverageRule(0, style, ranges);
      break;
    case 'belowAverage':
      cf.addAverageRule(1, style, ranges);
      break;
    default:
      cf.addCellValueRule(2, 0, null, style, ranges);
      break;
  }
}

/* Trial (TASK 75 probe): data bars serialise the named colour, `(Automatic)` bounds
 * and — for the solid-fill gallery row — `gradient:false`; colour scales store the
 * scale colours reversed (first name = max colour) as plain colour names. */
export function applyDataBar(
  d: Designer,
  color: string,
  gradient = true,
): void {
  const sheet = activeSheet(d);
  const GC = d.gc;
  const ranges = activeRanges(sheet).map(
    (range) =>
      new GC.Spread.Sheets.Range(
        Math.max(0, range.row),
        Math.max(0, range.col),
        range.rowCount < 0 ? sheet.getRowCount() : range.rowCount,
        range.colCount < 0 ? sheet.getColumnCount() : range.colCount,
      ),
  );
  // Trial preset json: `minValue`/`maxValue` are the literal `(Automatic)` string and
  // the types serialise as automatic (omitted); solid-fill bars add `gradient:false`.
  const rule = conditionFormatsOf(sheet).addDataBarRule(
    1,
    '(Automatic)',
    2,
    '(Automatic)',
    color,
    ranges,
  );
  if (!gradient) rule.gradient(false);
}
export function applyColorScale(d: Designer, kind: string): void {
  const sheet = activeSheet(d);
  const GC = d.gc;
  const ranges = activeRanges(sheet).map(
    (range) =>
      new GC.Spread.Sheets.Range(
        Math.max(0, range.row),
        Math.max(0, range.col),
        range.rowCount < 0 ? sheet.getRowCount() : range.rowCount,
        range.colCount < 0 ? sheet.getColumnCount() : range.colCount,
      ),
  );
  const pairs: Record<string, [string, string, string?]> = {
    gyr: ['green', 'yellow', 'red'],
    ryg: ['red', 'yellow', 'green'],
    gwr: ['green', 'white', 'red'],
    rwg: ['red', 'white', 'green'],
    bwr: ['blue', 'white', 'red'],
    rwb: ['red', 'white', 'blue'],
    wr: ['white', 'red'],
    rw: ['red', 'white'],
    gw: ['green', 'white'],
    wg: ['white', 'green'],
    gy: ['green', 'yellow'],
    yg: ['yellow', 'green'],
  };
  const p = pairs[kind] ?? pairs.gyr;
  // The trial stores min = the scale's right-most colour, max = its left-most one,
  // and never a bound value on the preset path (types 1/2/4 carry automatic/percent).
  const min = String(p[p.length - 1]),
    max = String(p[0]);
  const cf = conditionFormatsOf(sheet);
  if (p.length === 3)
    cf.add3ScaleRule(
      1,
      undefined,
      min,
      4,
      undefined,
      String(p[1]),
      2,
      undefined,
      max,
      ranges,
    );
  else cf.add2ScaleRule(1, undefined, min, 2, undefined, max, ranges);
}
export function applyIconSet(d: Designer, iconSet: number): void {
  const sheet = activeSheet(d);
  const GC = d.gc;
  const ranges = activeRanges(sheet).map(
    (range) =>
      new GC.Spread.Sheets.Range(
        Math.max(0, range.row),
        Math.max(0, range.col),
        range.rowCount < 0 ? sheet.getRowCount() : range.rowCount,
        range.colCount < 0 ? sheet.getColumnCount() : range.colCount,
      ),
  );
  sheet.conditionalFormats.addIconSetRule(iconSet, ranges);
}

export function clearConditional(d: Designer, sheetWide: boolean): void {
  const sheet = activeSheet(d);
  if (sheetWide) sheet.conditionalFormats.clearRule();
  else
    for (const range of activeRanges(sheet))
      sheet.conditionalFormats.removeRuleByRange(
        range.row,
        range.col,
        range.rowCount,
        range.colCount,
      );
  sheet.invalidateLayout();
}
