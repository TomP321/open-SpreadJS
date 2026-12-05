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
  const startRowRelative = Boolean(
    relative & RangeReferenceRelative.startRowRelative,
  );
  const startColRelative = Boolean(
    relative & RangeReferenceRelative.startColRelative,
  );
  const endRowRelative = Boolean(
    relative & RangeReferenceRelative.endRowRelative,
  );
  const endColRelative = Boolean(
    relative & RangeReferenceRelative.endColRelative,
  );
  if (useR1C1) {
    const part = (
      row: number,
      col: number,
      rowRel: boolean,
      colRel: boolean,
    ) => {
      const rowText = formatRcPart(row, rowRel);
      const colText = formatRcPart(col, colRel);
      return `R${rowText}C${colText}`;
    };
    const start = part(
      range.row - baseRow,
      range.col - baseCol,
      startRowRelative,
      startColRelative,
    );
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

/**
 * Formatta un Range con indici a partire da zero come frammento di riferimento, assoluto di default.
 * @param {number} [baseRow] - Riga di origine a partire da zero per la formattazione R1C1.
 * @param {number} [baseCol] - Colonna di origine a partire da zero per la formattazione R1C1.
 * @param {number} [rangeReferenceRelative] - Maschera di bit degli estremi relativi (zero indica tutti assoluti).
 * @remarks Non antepone il nome del foglio né il segno di uguale. R1C1 attualmente sottrae
 * l'origine anche per le componenti assolute; usa un'origine a zero per queste componenti.
 */
export function rangeToFormula(
  range: Range,
  baseRow = 0,
  baseCol = 0,
  rangeReferenceRelative: number = RangeReferenceRelative.allAbsolute,
  useR1C1 = false,
): string {
  return formatRange(range, baseRow, baseCol, rangeReferenceRelative, useR1C1);
}

/**
 * Unisce con virgole i frammenti di riferimento degli intervalli, applicando la stessa origine e
 * maschera relativa a ogni intervallo. Ha gli stessi limiti R1C1 di rangeToFormula.
 * @returns {string} - Testo dei riferimenti, o stringa vuota se la lista è vuota.
 */
export function rangesToFormula(
  ranges: Range[],
  baseRow = 0,
  baseCol = 0,
  rangeReferenceRelative: number = RangeReferenceRelative.allAbsolute,
  useR1C1 = false,
): string {
  return ranges
    .map((range) =>
      formatRange(range, baseRow, baseCol, rangeReferenceRelative, useR1C1),
    )
    .join(',');
}
