import { shortDate } from './general-data.ts';
import { SLICER_BLANK_TEXT, type SlicerCell } from './types.ts';
import type { Table } from '../tables.ts';

export function buildNames(table: Table): string[] {
  return table.columns.map((column, index) =>
    String(column.name() ?? `Column${index + 1}`),
  );
}

export function buildMatrix(table: Table): SlicerCell[][] {
  const sheet = table.sheet;
  if (!sheet) return [];
  const names = buildNames(table);
  const dataRange = table.dataRange();
  const rows: SlicerCell[][] = [];
  for (let rowIndex = 0; rowIndex < dataRange.rowCount; rowIndex++) {
    const row: SlicerCell[] = [];
    for (let columnIndex = 0; columnIndex < names.length; columnIndex++) {
      const value = sheet.getValue(
        dataRange.row + rowIndex,
        dataRange.col + columnIndex,
      );
      row.push({ value, text: displayText(value) });
    }
    rows.push(row);
  }
  return rows;
}

/** Display text for a cell value, matching the trial's slicer item labels. */
export function displayText(value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  if (value instanceof Date) return shortDate(value);
  return String(value);
}

/** Item labels show "(blank)" for empty cells; the filter condition keeps "". */
export function displayTextOf(text: string): string {
  return text === '' ? SLICER_BLANK_TEXT : text;
}
