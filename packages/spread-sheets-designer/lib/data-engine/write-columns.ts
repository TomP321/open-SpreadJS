import type { Worksheet, GCRoot } from '../core-internals.ts';
import type { TextColumnFormat, TextToColumnsData } from './types.ts';
import { notEmpty } from './region.ts';
import { coerceFieldValue } from './field-formats.ts';
import { styleWriter } from '../core-internals.ts';

/**
 * Write the split result starting at the destination. Returns false when the
 * destination overlaps live cells that are not part of the source region.
 */
export function writeSplitColumns(
  sheet: Worksheet,
  GC: GCRoot,
  data: TextToColumnsData,
  destination: { row: number; col: number },
  rows: string[][],
  allowReplace = false,
): { replaced: boolean } {
  const region = data.region;
  const fieldCount = rows.reduce((max, row) => Math.max(max, row.length), 0);
  let replaced = false;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < fieldCount; c++) {
      const targetRow = destination.row + r,
        targetCol = destination.col + c;
      const insideSource =
        targetRow >= region.row &&
        targetRow < region.row + region.rowCount &&
        targetCol >= region.col &&
        targetCol < region.col + region.colCount;
      if (!insideSource && notEmpty(sheet, targetRow, targetCol))
        replaced = true;
    }
  }
  if (replaced && !allowReplace) return { replaced };
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < fieldCount; c++) {
      const format: TextColumnFormat = data.formats[c] ?? {
        format: 'General',
        dateType: 'MDY',
      };
      const targetRow = destination.row + r,
        targetCol = destination.col + c;
      if (format.format === 'Skip') continue;
      const raw = rows[r]?.[c];
      if (raw === undefined) continue;
      sheet.clear(
        targetRow,
        targetCol,
        1,
        1,
        3,
        GC.Spread.Sheets.StorageType.data,
      );
      const value = coerceFieldValue(raw, format, GC);
      if (value !== '') sheet.setValue(targetRow, targetCol, value);
      if (format.format === 'Date')
        styleWriter(sheet).setStyleRecord(targetRow, targetCol, {
          formatter: 'm/d/yyyy',
        });
    }
  }
  return { replaced: false };
}
