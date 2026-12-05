import { Range } from './primitives.ts';
import { GC } from './generated/enums.ts';
import type { Worksheet } from './worksheet.ts';
import { applyNamedCellTemplate } from './named-cell-template-apply.ts';

export { NamedCellTemplatesManager } from './named-cell-template-manager.ts';
export type { NamedCellTemplate } from './named-cell-template-manager.ts';
export { applyNamedCellTemplate } from './named-cell-template-apply.ts';

const VIEW = GC.Spread.Sheets.SheetArea.viewport;

/**
 * `Worksheet.applyNamedCellTemplate`: applies a template to one or more areas.
 * Accepted addresses are A1 ranges (`A1:C3`), whole rows (`5:6`), whole columns
 * (`A:A`), the whole sheet (`#All` — not supported by the trial either) and table
 * structured references (`Table1`, `Table1[[#Data]]`, `Table1[[#Headers]]`,
 * `Table1[[#Totals]]`). Unresolvable addresses and unknown template names are
 * ignored, as in the trial.
 */
export function applyNamedCellTemplateAddress(
  sheet: Worksheet,
  name: string,
  address: unknown,
): void {
  if (Array.isArray(address)) {
    for (const item of address)
      applyNamedCellTemplateAddress(sheet, name, item);
    return;
  }
  if (typeof address !== 'string') {
    // Legacy range-like addresses are open objects; only row and col are required by the existing guard.
    const range = address as {
      row?: number;
      col?: number;
      rowCount?: number;
      colCount?: number;
    };
    if (typeof range?.row === 'number' && typeof range.col === 'number')
      applyNamedCellTemplate(
        sheet,
        name,
        range.row,
        range.col,
        range.rowCount ?? 1,
        range.colCount ?? 1,
        VIEW,
      );
    return;
  }
  const reference = address.match(/^([^:\[!]+)\[\[(#[^\]]*)\]\]$/);
  if (reference) {
    const table = sheet.tables.findByName(reference[1]!);
    if (!table) return;
    const section = reference[2]!.toLowerCase();
    const header = table.headerIndex();
    const footer = table.footerIndex();
    let area: Range | null;
    switch (section) {
      case '#data':
        area = table.dataRange();
        break;
      case '#headers':
        area =
          header < 0 ? null : new Range(header, table.col, 1, table.colCount);
        break;
      case '#totals':
        area =
          footer < 0 ? null : new Range(footer, table.col, 1, table.colCount);
        break;
      default:
        area = table.range();
    }
    if (area)
      applyNamedCellTemplate(
        sheet,
        name,
        area.row,
        area.col,
        area.rowCount,
        area.colCount,
        VIEW,
      );
    return;
  }
  try {
    const range = sheet.getRange(address);
    applyNamedCellTemplate(
      sheet,
      name,
      range.row,
      range.col,
      range.rowCount,
      range.colCount,
      range.sheetArea,
    );
  } catch {
    // The trial ignores addresses it cannot resolve.
  }
}
