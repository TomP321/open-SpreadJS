import type { DesignerApi as Designer } from '../designer-api.ts';
import { dialogPivot, pivotsOfSheet } from './active-pivot.ts';
import { calcFieldEntries } from './field-entries.ts';
import { solveOrderEntries } from './solve-order.ts';
import { rangeWriter } from '../core-internals.ts';

/** PivotTable Analyze ▸ Fields, Items & Sets ▸ List Formulas (measured layout, probe 12). */
export const LIST_FORMULA_NOTES: [row: number, col: number, text: string][] = [
  [0, 0, 'Note:'],
  [0, 1, 'When a cell is updated by more than one formula,'],
  [1, 1, 'the value is set by the formula with the last solve order.'],
  [3, 1, 'To change the solve order for multiple calculated items or fields,'],
  [
    4,
    1,
    'on the Options tab, in the Calculations group, click Fields, Items, & Sets, and then click Solve Order.',
  ],
];

export function listPivotFormulas(d: Designer): boolean {
  const target = dialogPivot(d);
  if (!target) return true;
  const fields: { name: string; formula: string }[] = [];
  const items: { label: string; formula: string; order: number }[] = [];
  for (const pivot of pivotsOfSheet(d, target)) {
    for (const field of calcFieldEntries(pivot)) fields.push(field);
    /* The trial numbers the field block 0..n-1 and the item block by the item's priority
     * (1-based, probe 12: fields 0,1 and items 1,2); our core's priority bookkeeping is a
     * core-model gap, so the rank in the trial's own priority order is used. */
    solveOrderEntries(pivot).forEach((item, index) => {
      const formula = item.formula.startsWith('=')
        ? item.formula
        : `=${item.formula}`;
      items.push({
        label: `${item.sourceName}[${item.calcItemName}]`,
        formula,
        order: index + 1,
      });
    });
  }
  const wb = d.getWorkbook();
  const index = wb.getSheetCount();
  wb.addSheet(index);
  const sheet = wb.getSheet(index);
  const set = (row: number, col: number, value: string | number): void =>
    sheet.setValue(row, col, value);
  let row = 0;
  set(row++, 0, 'Calculated Field');
  /* Trial: only the calculated-FIELD header row carries the thin bottom border (probe 12:
   * `style: {borderBottom: {style: 1}}` on 1,0/1,1/1,2; the item header row has none). */
  const fieldHeaders: [number, string][] = [
    [0, 'Solve Order'],
    [1, 'Field'],
    [2, 'Formula'],
  ];
  for (const [col, text] of fieldHeaders) {
    set(row, col, text);
    rangeWriter(sheet.getRange(row, col, 1, 1)).setBorder(
      { style: 1 },
      { bottom: true },
    );
  }
  row++;
  fields.forEach((field, i) => {
    set(row, 0, i);
    set(row, 1, field.name);
    set(row, 2, field.formula);
    row++;
  });
  row++;
  set(row++, 0, 'Calculated Item');
  const itemHeaders: [number, string][] = [
    [0, 'Solve Order'],
    [1, 'Item'],
    [2, 'Formula'],
  ];
  for (const [col, text] of itemHeaders) set(row, col, text);
  row++;
  items.forEach((item) => {
    set(row, 0, item.order);
    set(row, 1, item.label);
    set(row, 2, item.formula);
    row++;
  });
  row += 2;
  for (const [offset, col, text] of LIST_FORMULA_NOTES)
    set(row + offset, col, text);
  /* Trial geometry (probe 12): column A 100 px, column B 596 px, column C auto-fitted to the
   * longest formula (205 px for `=GetPivotData("Region","North")`, 221 px for `…)+1`). */
  sheet.setColumnWidth(0, 100);
  sheet.setColumnWidth(1, 596);
  sheet.autoFitColumn(2);
  wb.setActiveSheetIndex(index);
  d.invalidate();
  return true;
}
