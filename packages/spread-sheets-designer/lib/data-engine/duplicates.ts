import type { Worksheet, GCRoot } from '../core-internals.ts';
import type { DuplicateData } from './types.ts';

/* ------------------------------------------------------- remove duplicates -- */

export type DuplicateResult = { removed: number; unique: number };

/**
 * Compact the region in place, keeping the first occurrence of each row keyed
 * by the compared columns. Cells below the last kept row (full region width)
 * are cleared; the sheet size and neighbouring cells stay untouched.
 */
export function removeDuplicateRows(
  sheet: Worksheet,
  data: DuplicateData,
  GC: GCRoot,
): DuplicateResult {
  const region = data.region;
  const columns = (data.columns ?? []).filter(
    (index) => index >= 0 && index < region.colCount,
  );
  if (!columns.length) return { removed: 0, unique: 0 };
  const start = region.row + (data.hasHeaders ? 1 : 0);
  const end = region.row + region.rowCount;
  const seen = new Set<string>();
  let removed = 0;
  let writeRow = start;
  for (let r = start; r < end; r++) {
    const key = JSON.stringify(
      columns.map((index) => sheet.getValue(r, region.col + index)),
    );
    if (seen.has(key)) {
      removed++;
      continue;
    }
    seen.add(key);
    if (writeRow !== r)
      sheet.copyTo(
        r,
        region.col,
        writeRow,
        region.col,
        1,
        region.colCount,
        GC.Spread.Sheets.CopyToOptions.all,
      );
    writeRow++;
  }
  if (writeRow < end)
    sheet.clear(
      writeRow,
      region.col,
      end - writeRow,
      region.colCount,
      3,
      GC.Spread.Sheets.StorageType.data,
    );
  return { removed, unique: writeRow - start };
}
