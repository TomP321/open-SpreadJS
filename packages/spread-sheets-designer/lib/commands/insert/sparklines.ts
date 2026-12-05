import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { formulaSparklineText } from '../../dialogs/FormulaSparklineDialogs.tsx';
import { parseA1, selectionRange } from './range.ts';
import { sparklineFormulas } from './sparkline-formulas.ts';

export function applySparklines(
  d: Designer,
  name: string,
  _args: Record<string, unknown>,
  sheet: Worksheet,
  data: Record<string, unknown>,
): boolean {
  switch (name) {
    case 'applySparklines': {
      const fn = String(data.sparklineFunction ?? 'LINESPARKLINE');
      // TASK 93: the generic dialog's `isFormulaSparkline` unchecked for the
      // LINE/COLUMN/WINLOSS family creates classic sparklines (trial behavior);
      // everything else stays formula-based.
      const classic =
        /^(LINE|COLUMN|WINLOSS)/.test(fn) && data.isFormulaSparkline === false;
      const items = sparklineFormulas(
        fn,
        String(data.dataRange ?? ''),
        String(data.locationRange ?? ''),
      );
      if (classic) {
        const Sparklines = d.gc.Spread.Sheets.Sparklines;
        let sparklineType: number;
        if (fn.startsWith('LINE'))
          sparklineType = Sparklines.SparklineType.line;
        else if (fn.startsWith('COLUMN'))
          sparklineType = Sparklines.SparklineType.column;
        else sparklineType = Sparklines.SparklineType.winloss;
        const setting = new Sparklines.SparklineSetting();
        for (const item of items) {
          const match =
            /^=(?:LINE|COLUMN|WINLOSS)SPARKLINE\(([^,)]+),(\d)\)$/.exec(
              item.formula,
            );
          if (match) {
            const orientation =
              Number(match[2]) === Sparklines.DataOrientation.horizontal
                ? Sparklines.DataOrientation.horizontal
                : Sparklines.DataOrientation.vertical;
            sheet.setSparkline(
              item.row,
              item.col,
              match[1],
              orientation,
              sparklineType,
              setting,
            );
          }
        }
        return true;
      }
      for (const item of items)
        sheet.setFormula(item.row, item.col, item.formula);
      return true;
    }
    case 'applyFormulaSparkline': {
      // TASK 93: the per-type dialogs write their composed formula; a blank
      // Location Range targets the active cell, like the trial.
      const fn = String(data.sparklineFunction ?? '');
      const formula = formulaSparklineText(fn, data);
      if (!formula) return true;
      const reference = String(data.locationRange ?? '').trim();
      const target = reference
        ? parseA1(reference)
        : (() => {
            const c = selectionRange(d);
            return { row: c.row, col: c.col, rowCount: 1, colCount: 1 };
          })();
      if (target.rowCount > 1 || target.colCount > 1)
        throw new Error(
          'Location reference does not support cell range, it should be single cell',
        );
      sheet.setFormula(
        Math.max(0, target.row),
        Math.max(0, target.col),
        formula,
      );
      return true;
    }
    default:
      return false;
  }
}
