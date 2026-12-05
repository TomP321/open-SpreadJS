import type { Worksheet } from '../worksheet.ts';
import type { AreaData, CellData } from '../sheet-common.ts';
import { Range } from '../primitives.ts';
import { isBoundDataCell } from './bound-cell.ts';
import { adjustFormula } from '../range.ts';
import { materializeCopyStyle } from './copy-style.ts';
import { CopyToOptions } from './enums.ts';

export function copyCrossCells(
  target: Worksheet,
  sdata: AreaData,
  from: Range,
  tr: number,
  tc: number,
  dr: number,
  dc: number,
  flags: [keyof CellData, number][],
  option: number,
  materialize: boolean,
  touched: [number, number][],
  boundWrites: [number, number, { value?: unknown }][],
): void {
  for (const [r, c, cell] of [...sdata.cells.entries()]) {
    if (!from.contains(r, c)) continue;
    const nr = r + dr,
      nc = c + dc;
    const dest = target.ensure(nr, nc);
    const bound =
      (option & CopyToOptions.value) !== 0 && isBoundDataCell(target, nr, nc);
    if (bound) boundWrites.push([nr, nc, cell]);
    for (const [key, flag] of flags)
      if (
        option & flag &&
        cell[key] !== undefined &&
        !(bound && (key === 'value' || key === 'formula'))
      ) {
        let transferredValue: unknown;
        if (key === 'formula') {
          transferredValue = target.calcEngine?.translateFormula
            ? target.calcEngine.translateFormula(String(cell[key]), dr, dc)
            : adjustFormula(String(cell[key]), dr, dc);
        } else if (key === 'style' && materialize)
          transferredValue = materializeCopyStyle(cell[key]);
        else transferredValue = cell[key];
        Object.assign(dest, { [key]: transferredValue });
      }
    if (materialize && option & CopyToOptions.style)
      dest.style = materializeCopyStyle(cell.style);
    target.prune(nr, nc);
    touched.push([nr, nc]);
  }
  if (materialize && option & CopyToOptions.style) {
    const boundSet = new Set(boundWrites.map(([r, c]) => `${r}:${c}`));
    const written = new Set(
      touched.map(([r, c]) => `${r}:${c}`).filter((key) => !boundSet.has(key)),
    );
    for (let r = 0; r < from.rowCount; r++)
      for (let c = 0; c < from.colCount; c++) {
        const nr = tr + r,
          nc = tc + c;
        if (
          written.has(`${nr}:${nc}`) ||
          nr >= target.getRowCount() ||
          nc >= target.getColumnCount()
        )
          continue;
        const source = sdata.cells.get(from.row + r, from.col + c);
        const dest = target.ensure(nr, nc);
        dest.style = materializeCopyStyle(source?.style ?? undefined);
        target.prune(nr, nc);
        touched.push([nr, nc]);
      }
  }
}
