import { Range } from '../primitives.ts';
import { RangeReferenceRelative } from './api-expression-types.ts';
import { columnLabel } from './parser.ts';

function formatRcPart(value: number, relative: boolean): string {
  if (!relative) return String(value + 1);
  return value === 0 ? '' : `[${value}]`;
}

function formatRange(
  range: Range,
  baseRow: number,
  baseCol: number,
  relative: number,
  useR1C1: boolean,
): string {
  const startRowRelative = Boolean(relative & RangeReferenceRelative.startRowRelative);
  const startColRelative = Boolean(relative & RangeReferenceRelative.startColRelative);
  const endRowRelative = Boolean(relative & RangeReferenceRelative.endRowRelative);
  const endColRelative = Boolean(relative & RangeReferenceRelative.endColRelative);
  if (useR1C1) {
    const part = (row: number, col: number, rowRel: boolean, colRel: boolean) => {
      const rowText = formatRcPart(row, rowRel);
      const colText = formatRcPart(col, colRel);
      return `R${rowText}C${colText}`;
    };
    const start = part(range.row - baseRow, range.col - baseCol, startRowRelative, startColRelative);
    if (range.rowCount === 1 && range.colCount === 1) return start;
    const end = part(
      range.row + range.rowCount - 1 - baseRow,
      range.col + range.colCount - 1 - baseCol,
      endRowRelative,
      endColRelative,
    );
    return `${start}:${end}`;
  }
  const cell = (row: number, col: number, rowRel: boolean, colRel: boolean) =>
    `${colRel ? '' : '$'}${columnLabel(col)}${rowRel ? '' : '$'}${row + 1}`;
  const start = cell(range.row, range.col, startRowRelative, startColRelative);
  if (range.rowCount === 1 && range.colCount === 1) return start;
  const end = cell(
    range.row + range.rowCount - 1,
    range.col + range.colCount - 1,
    endRowRelative,
    endColRelative,
  );
  return `${start}:${end}`;
}

export function rangeToFormula(
  range: Range,
  baseRow = 0,
  baseCol = 0,
  rangeReferenceRelative: number = RangeReferenceRelative.allAbsolute,
  useR1C1 = false,
): string {
  return formatRange(range, baseRow, baseCol, rangeReferenceRelative, useR1C1);
}

export function rangesToFormula(
  ranges: Range[],
  baseRow = 0,
  baseCol = 0,
  rangeReferenceRelative: number = RangeReferenceRelative.allAbsolute,
  useR1C1 = false,
): string {
  return ranges
    .map((range) => formatRange(range, baseRow, baseCol, rangeReferenceRelative, useR1C1))
    .join(',');
}
