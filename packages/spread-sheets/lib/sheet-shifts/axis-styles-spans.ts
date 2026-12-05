import type { Worksheet } from '../worksheet.ts';
import type { AreaData } from '../sheet-common.ts';
import { Range, clone, Style } from '../primitives.ts';
import { CopyToOptions } from './enums.ts';

export function transferAxisStylesAndSpans(
  sheet: Worksheet,
  data: AreaData,
  from: Range,
  target: Range,
  tr: number,
  tc: number,
  option: number,
  move: boolean,
  materialize: boolean,
  wholeColumns: boolean,
  wholeRows: boolean,
  spans: Range[],
): void {
  // The const assertions retain heterogeneous axis tuples and index/style pairs during sparse transfer.
  if (option & CopyToOptions.style)
    for (const [styles, whole, start, end, destination] of [
      [data.colStyles, wholeColumns, from.col, from.col + from.colCount, tc],
      [data.rowStyles, wholeRows, from.row, from.row + from.rowCount, tr],
    ] as const)
      if (whole) {
        const source = [...styles]
          .filter(([i]) => i >= start && i < end)
          .map(([i, s]) => [i, clone(s)] as const);
        for (const i of styles.keys())
          if (
            (i >= destination && i < destination + end - start) ||
            (move && i >= start && i < end)
          )
            styles.delete(i);
        for (const [i, s] of source) styles.set(i - start + destination, s);
      }
  if (option & CopyToOptions.span) {
    data.spans = data.spans.filter(
      (s) =>
        !target.intersect(s.row, s.col, s.rowCount, s.colCount) &&
        !(move && from.containsRange(s)),
    );
    for (const s of spans)
      data.spans.push(s.offset(tc - from.col, tr - from.row));
    // TASK 136 (battery key ui-cut-span): the raw CUT move also materialises runtime cell objects
    // under the moved spans — the trial's getStyle reports the (unserialised) empty style there.
    if (!materialize)
      for (const s of spans) {
        const nr = s.row + tr - from.row,
          nc = s.col + tc - from.col;
        for (let i = 0; i < s.rowCount; i++)
          for (let j = 0; j < s.colCount; j++) {
            if (i || j) {
              const dest = sheet.ensure(nr + i, nc + j);
              if (dest.style === undefined) {
                const bare = new Style();
                bare.font = '';
                dest.style = bare;
              }
            }
          }
      }
  }
}
