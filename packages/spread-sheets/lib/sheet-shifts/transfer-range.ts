import type { Worksheet } from '../worksheet.ts';
import { validateTransfer } from './validate-transfer.ts';
import { Range, clone } from '../primitives.ts';
import type { CellData } from '../sheet-common.ts';
import { rememberTransferValues } from './transfer-values.ts';
import { writeTransferredCells } from './write-cells.ts';
import { transferAxisStylesAndSpans } from './axis-styles-spans.ts';
import { transferValidations } from './transfer-validations.ts';
import { writeVirtualValues } from './write-virtual.ts';
import { transferComments } from './transfer-comments.ts';
import { recalcTransfer } from './recalc-transfer.ts';
import { CopyToOptions } from './enums.ts';

export function transferRange(
  sheet: Worksheet,
  fr: number,
  fc: number,
  tr: number,
  tc: number,
  rc: number,
  cc: number,
  option: number,
  move: boolean,
  // TASK 136 (battery keys ui-cut-styled vs copyTo-all): the PUBLIC copyTo/moveTo materialise the
  // cell style on the target; the official's internal CUT+paste path does NOT — it moves the raw
  // source style record as-is.
  materialize = true,
): void {
  validateTransfer(sheet, fr, fc, tr, tc, rc, cc);
  const wholeColumns = fr === -1,
    wholeRows = fc === -1;
  tr = Math.max(0, tr);
  tc = Math.max(0, tc);
  const from = new Range(fr, fc, rc, cc).normalized(
      sheet.rows.count,
      sheet.cols.count,
    ),
    target = new Range(tr, tc, from.rowCount, from.colCount),
    data = sheet.area();
  const flags: [keyof CellData, number][] = [
    ['value', CopyToOptions.value],
    ['formula', CopyToOptions.formula],
    ['style', CopyToOptions.style],
    ['validator', CopyToOptions.style],
    ['tag', CopyToOptions.tag],
    ['bindingPath', CopyToOptions.bindingPath],
    ['defaultValue', CopyToOptions.defaultValue],
    ['altText', CopyToOptions.altText],
    ['hyperlink', CopyToOptions.hyperlink],
  ];
  // TASK 134 (`boundCopy`): on a data-bound sheet the trial's value flag copies the
  // VIRTUAL value and writes it through the binding into the record — a physical cell
  // clone would silently keep the bound value.
  const boundWrite =
    (option & CopyToOptions.value) !== 0 && sheet.hasBoundValues === true;
  const oldValues = rememberTransferValues(
    sheet,
    data,
    from,
    target,
    tr,
    tc,
    option,
    move,
  );
  const cells = [...data.cells.entries()]
    .filter(([r, c]) => from.contains(r, c))
    .map(([r, c, v]) => {
      const copy = clone(v);
      const source = v.hyperlink;
      if (
        copy.hyperlink &&
        source &&
        Object.prototype.hasOwnProperty.call(source, '_fresh')
      )
        Object.defineProperty(copy.hyperlink, '_fresh', {
          value: true,
          enumerable: false,
          configurable: true,
        });
      // Preserve the readonly coordinate/cell tuple expected by writeTransferredCells.
      return [r, c, copy] as const;
    });
  // TASK 134 (`A.copy_span`): the trial copies every span that OVERLAPS the source
  // rectangle (the whole span, offset to the target), not only fully contained ones.
  const spans = data.spans
    .filter((s) => from.intersect(s.row, s.col, s.rowCount, s.colCount))
    .map(clone);
  const comments = sheet.comments
    .all()
    .filter((c) => from.contains(c.rowIndex(), c.colIndex()))
    .map((c) => c.toJSON());
  const threads = sheet.threadedComments
    .all()
    .filter((t) => from.contains(t.row(), t.col()))
    .map((t) => ({ row: t.row(), col: t.col(), json: t.toJSON() }));
  const boundWrites = writeTransferredCells(
    sheet,
    data,
    from,
    target,
    tr,
    tc,
    option,
    move,
    materialize,
    boundWrite,
    flags,
    cells,
  );
  transferAxisStylesAndSpans(
    sheet,
    data,
    from,
    target,
    tr,
    tc,
    option,
    move,
    materialize,
    wholeColumns,
    wholeRows,
    spans,
  );
  // TASK 136b (probes P3/P5/P6 in `.probe/t136b/probe1.mjs`): data validation travels with the
  // STYLE bit, conditional formats with the CONDITIONALFORMAT bit — a copy or move that carries
  // the style bit but not the conditional-format bit leaves every rule where it is.
  if (option & CopyToOptions.style)
    transferValidations(sheet, sheet, from, tr - from.row, tc - from.col, move);
  if (option & CopyToOptions.conditionalFormat)
    sheet.conditionalFormats._transferRules(
      from,
      tr - from.row,
      tc - from.col,
      move,
    );
  writeVirtualValues(sheet, from, tr, tc, boundWrite);
  transferComments(
    sheet,
    from,
    target,
    tr,
    tc,
    option,
    move,
    comments,
    threads,
  );
  recalcTransfer(sheet, from, tr, tc, move, boundWrites, oldValues);
  sheet.batch.invalidate();
}
