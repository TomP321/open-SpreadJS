import { normalizeFormulaText } from '../calc/parser.ts';
import { type Table } from './table-model.ts';

export function tableSetColumnFormula<T extends Table>(
  table: T,
  tableColumnIndex: number,
  formula: string,
): T {
  const column = table.columns[tableColumnIndex];
  if (column) {
    // TASK 89: table formulas are stored canonical-English, like cell formulas, so the
    // per-row regeneration in writeDataFormulas stays grammar-independent.
    const userText = normalizeFormulaText(
      formula,
      table.sheet?.calcEngine?.isR1C1?.() ?? false,
    );
    const canonical = userText.replace(
      /(^|[^A-Za-z0-9_])\[([^\]]+)\]/g,
      (_m, prefix: string, inner: string) =>
        /^#|^@/.test(inner)
          ? `${prefix}[${inner}]`
          : `${prefix}${table.tableName}[${inner}]`,
    );
    column.fields.formula = userText;
    // The footer formula is qualified only when a footer actually exists.
    column.fields.footerFormula = table.options.showFooter
      ? canonical
      : userText;
    if (table.sheet && table.options.showFooter) {
      table.sheet._setFormula(
        table.footerIndex(),
        table.col + tableColumnIndex,
        canonical,
      );
    }
  }
  return table;
}

export function tableSetColumnDataFormula<T extends Table>(
  table: T,
  tableColumnIndex: number,
  formula: string | null,
): T {
  const column = table.columns[tableColumnIndex];
  if (column) {
    if (formula == null) delete column.fields.dataAreaFormula;
    else
      column.fields.dataAreaFormula = normalizeFormulaText(
        formula,
        table.sheet?.calcEngine?.isR1C1?.() ?? false,
      );
  }
  return table;
}

export function tableWriteDataFormulas(table: Table): void {
  if (!table.sheet) return;
  const data = table.dataRange();
  for (let c = 0; c < table.colCount; c++) {
    const formula = table.columns[c]?.fields.dataAreaFormula;
    if (typeof formula !== 'string') continue;
    for (let r = data.row; r < data.row + data.rowCount; r++)
      table.sheet._setFormula(r, table.col + c, formula);
  }
}
