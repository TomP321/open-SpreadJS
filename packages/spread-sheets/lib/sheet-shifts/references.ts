import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import { shiftRangeOnAxis } from '../features/cf-base.ts';
import {
  adjustRefsForStructure,
  parseFormula,
  astToText,
} from '../calc/parser.ts';

/**
 * TASK 134 (battery 2 `setRowCountShrink.st`/`setColCountShrink.st`, battery 5 `rowShiftCF`):
 * moving rows/columns relocates rule ranges, validator ranges and custom-name references;
 * shrinking the sheet by `setRowCount`/`setColumnCount` leaves all of them untouched on the
 * trial (a rule may extend past the new edge, and a table keeps its full width).
 */
export function shiftSheetReferences(
  sheet: Worksheet,
  axis: 'row' | 'col',
  index: number,
  amount: number,
  remove: boolean,
): void {
  sheet.conditionalFormats._shift(axis, index, amount, remove);
  for (const record of sheet.validationRecords) {
    record.ranges = record.ranges
      .map((range: Range) =>
        shiftRangeOnAxis(range, axis, index, amount, remove),
      )
      .filter((range: Range | null): range is Range => range !== null);
    if (typeof record.validator._ranges === 'function')
      record.validator._ranges(record.ranges);
  }
  for (const info of sheet.getCustomNames()) {
    const text = info._formulaText();
    if (!text) continue;
    try {
      const ast = adjustRefsForStructure(
        parseFormula(text),
        axis,
        index,
        amount,
        remove,
        sheet.name(),
        true,
      );
      const next = astToText(ast);
      if (next !== text) info.set(undefined, next);
    } catch {
      /* an unparseable stored expression keeps its text, like the trial's defensive path */
    }
  }
}
