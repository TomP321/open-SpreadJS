import { clone, Range, Style } from './primitives.ts';
import type { Worksheet } from './worksheet.ts';
import { ruleFromJSON } from './features/conditional-formatting.ts';
import { DefaultDataValidator } from './features/data-validation.ts';
import type { JsonRecord } from './serialization.ts';
import type {
  NamedCellTemplate,
  NamedCellTemplatesManager,
} from './named-cell-template-manager.ts';

/** The style a template contributes: an inline style record or a registered named style. */
function templateStyle(
  sheet: Worksheet,
  template: NamedCellTemplate,
): Style | null {
  if (typeof template.style === 'string')
    return sheet.getNamedStyle(template.style) ?? null;
  if (!template.style) return null;
  return Object.assign(new Style(), clone(template.style));
}

/**
 * Applies a registered template to a cell area (`CellRange.applyNamedCellTemplate`
 * and `Worksheet.applyNamedCellTemplate`): the template style is written to every
 * cell of the area, its conditional formats and data validations are registered
 * for the area, and whole-row/whole-column areas (`rowCount` or `colCount` of -1)
 * expand to the current axis size. An unknown template name is ignored, as in the
 * trial; `cellStates` recorded by `createFromCell` are kept in the template but
 * not attached to the target cells yet.
 */
export function applyNamedCellTemplate(
  sheet: Worksheet,
  name: string,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
  area: number,
): void {
  // The sheet parent may be a host with the optional template manager, beyond its declared surface.
  const template = (
    sheet.parent as
      { namedCellTemplates?: NamedCellTemplatesManager } | undefined
  )?.namedCellTemplates?.get(name);
  if (!template) return;
  const start = { row: Math.max(0, row), col: Math.max(0, col) };
  const rows = rowCount < 0 ? sheet.getRowCount(area) - start.row : rowCount;
  const columns =
    colCount < 0 ? sheet.getColumnCount(area) - start.col : colCount;
  const style = templateStyle(sheet, template);
  if (style) {
    // Whole-row and whole-column areas use the trial's row/column style entries.
    if (col === -1 && row >= 0)
      for (let r = start.row; r < start.row + rows; r++)
        sheet.setStyle(r, -1, style, area);
    else if (row === -1 && col >= 0)
      for (let c = start.col; c < start.col + columns; c++)
        sheet.setStyle(-1, c, style, area);
    else
      for (let r = start.row; r < start.row + rows; r++)
        for (let c = start.col; c < start.col + columns; c++)
          sheet.setStyle(r, c, style, area);
  }
  for (const definition of template.conditionalFormats ?? []) {
    // Stored conditional-format objects are open JSON records consumed by the rule decoder.
    const rule = ruleFromJSON(definition as JsonRecord);
    if (!rule) continue;
    rule.ranges([new Range(start.row, start.col, rows, columns)]);
    sheet.conditionalFormats.addRule(rule);
  }
  for (const definition of template.dataValidations ?? []) {
    const validator = new DefaultDataValidator();
    // Saved validation definitions use the same open JSON payload as fromJSON.
    validator.fromJSON(definition as Record<string, unknown>);
    sheet.setDataValidator(
      start.row,
      start.col,
      rows,
      columns,
      validator,
      area,
    );
  }
}
