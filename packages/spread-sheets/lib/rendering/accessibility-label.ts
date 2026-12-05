import type { Worksheet } from '../worksheet.ts';
import { ltext } from '../localization.ts';
import { columnLabel } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function a11yLabel(
  renderer: WorkbookRenderer,
  sheet: Worksheet,
): string {
  const row = sheet.activeRow ?? 0,
    col = sheet.activeCol ?? 0;
  const ref =
    renderer.workbook.options?.referenceStyle === 1
      ? `R${row + 1}C${col + 1}`
      : `${columnLabel(col)}${row + 1}`;
  let label = `${ltext('a11y.cell', 'cell')} ${ref} `;
  const alt = sheet.getAltText(row, col);
  if (typeof alt === 'string' && alt) {
    const value = sheet.getValue(row, col);
    return (
      label +
      alt
        .replace(/\{value\}/g, String(value ?? ''))
        .replace(/\{formatted\}/g, sheet.getText(row, col))
    );
  }
  const value = sheet.getValue(row, col);
  if (value !== null && value !== undefined && value !== '')
    label += `${ltext('a11y.hasValue', 'has value')} ${sheet.getText(row, col)}, `;
  const formula = sheet.getFormula(row, col);
  if (formula)
    label += `${ltext('a11y.hasFormula', 'has formula')} =${formula}, `;
  return label;
}
