import { Range } from './primitives.ts';
import { detectFillSeries } from './fill-auto.ts';
import type { Worksheet } from './worksheet.ts';

export function fillSeriesLines(
  area: NonNullable<ReturnType<Worksheet['areas']['get']>>,
  start: Range,
  autoFillType: number | null,
  vertical: boolean,
): Map<number, ReturnType<typeof detectFillSeries>> {
  // fillSeries (1): one detected series per start line along the fill axis (battery
  // `g1.fill_series_down`: values {1,2} extended to 3,4,5).
  const seriesLines = new Map<number, ReturnType<typeof detectFillSeries>>();
  // TASK 139b (probe `.probe/t139b/fill-official.json` `withoutFormatting`: start {1,2} fills
  // 3,4,5): `fillWithoutFormatting` runs the same series detection as `fillSeries` — it only
  // drops the style copy.
  if (autoFillType === 1 || autoFillType === 3) {
    if (vertical)
      for (let c = 0; c < start.colCount; c++) {
        const line: unknown[] = [];
        let hasFormula = false;
        for (let r = 0; r < start.rowCount; r++) {
          const cell = area.cells.get(start.row + r, start.col + c);
          line.push(cell?.value);
          if (cell && typeof cell.formula === 'string') hasFormula = true;
        }
        seriesLines.set(
          start.col + c,
          hasFormula ? null : detectFillSeries(line),
        );
      }
    else
      for (let r = 0; r < start.rowCount; r++) {
        const line: unknown[] = [];
        let hasFormula = false;
        for (let c = 0; c < start.colCount; c++) {
          const cell = area.cells.get(start.row + r, start.col + c);
          line.push(cell?.value);
          if (cell && typeof cell.formula === 'string') hasFormula = true;
        }
        seriesLines.set(
          start.row + r,
          hasFormula ? null : detectFillSeries(line),
        );
      }
  }
  return seriesLines;
}
