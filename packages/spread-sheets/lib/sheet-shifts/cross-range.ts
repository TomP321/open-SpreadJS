import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import type { CellData } from '../sheet-common.ts';
import { copyCrossCells } from './cross-cells.ts';
import { Comment } from '../comments.ts';
import { transferValidations } from './transfer-validations.ts';
import { recalcCrossTransfer } from './cross-recalc.ts';
import { CopyToOptions } from './enums.ts';

/**
 * TASK 136 (battery key ui-cross-sheet-paste, `.probe/t136/batt3-official.json`): an internal
 * copy/cut pasted onto ANOTHER sheet keeps the clipboard block as a rich transfer — the official
 * carries the formulas over (`A1*3` stays a formula at the same relative offset) together with the
 * styles (materialised like copyTo), spans and comments, and the cut clears the source range.
 */
export function transferRangeCross(
  source: Worksheet,
  from: Range,
  target: Worksheet,
  tr: number,
  tc: number,
  option: number,
  move: boolean,
  materialize = true,
): void {
  const sdata = source.area(),
    tdata = target.area();
  const dr = tr - from.row,
    dc = tc - from.col;
  const toRange = new Range(tr, tc, from.rowCount, from.colCount);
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
  for (const [r, c, cell] of [...tdata.cells.entries()]) {
    if (!toRange.contains(r, c)) continue;
    for (const [key, flag] of flags) if (option & flag) delete cell[key];
    if (option & CopyToOptions.value) delete cell.formula;
    tdata.cells.set(r, c, Object.keys(cell).length ? cell : undefined);
  }
  if (option & CopyToOptions.span)
    tdata.spans = tdata.spans.filter(
      (sp) => !toRange.intersect(sp.row, sp.col, sp.rowCount, sp.colCount),
    );
  if (option & CopyToOptions.comment)
    for (const cm of target.comments.all())
      if (toRange.contains(cm.rowIndex(), cm.colIndex()))
        target.comments.remove(cm.rowIndex(), cm.colIndex());
  const touched: [number, number][] = [];
  const boundWrites: [number, number, { value?: unknown }][] = [];
  copyCrossCells(
    target,
    sdata,
    from,
    tr,
    tc,
    dr,
    dc,
    flags,
    option,
    materialize,
    touched,
    boundWrites,
  );
  if (option & CopyToOptions.span)
    for (const sp of sdata.spans)
      if (from.intersect(sp.row, sp.col, sp.rowCount, sp.colCount))
        tdata.spans.push(sp.offset(dc, dr));
  if (option & CopyToOptions.comment)
    for (const cm of source.comments.all()) {
      if (!from.contains(cm.rowIndex(), cm.colIndex())) continue;
      const raw = cm.toJSON();
      const c = new Comment();
      c.fromJSON(raw);
      target.comments.set(
        Number(raw.rowIndex) + dr,
        Number(raw.colIndex) + dc,
        c,
      );
    }
  // TASK 136 / 136b (battery key ui-cross-sheet-paste, probes P3/P5/P6): validators follow the
  // style bit, conditional formats the conditionalFormat bit.
  if (option & CopyToOptions.style)
    transferValidations(source, target, from, dr, dc, move);
  if (option & CopyToOptions.conditionalFormat)
    source.conditionalFormats._transferRules(
      from,
      dr,
      dc,
      move,
      target.conditionalFormats,
    );
  const cleared: [number, number][] = [];
  if (move) {
    for (const [r, c, cell] of [...sdata.cells.entries()]) {
      if (!from.contains(r, c)) continue;
      for (const [key, flag] of flags) if (option & flag) delete cell[key];
      if (option & CopyToOptions.value) delete cell.formula;
      sdata.cells.set(r, c, Object.keys(cell).length ? cell : undefined);
      cleared.push([r, c]);
    }
    if (option & CopyToOptions.span)
      sdata.spans = sdata.spans.filter((sp) => !from.containsRange(sp));
    if (option & CopyToOptions.comment)
      for (const cm of source.comments.all())
        if (from.contains(cm.rowIndex(), cm.colIndex()))
          source.comments.remove(cm.rowIndex(), cm.colIndex());
  }
  // TASK 136 (battery key ui-paste-over-table): bound target values write through the data source.
  for (const [nr, nc, cell] of boundWrites)
    if (cell.value !== undefined) target.setValue(nr, nc, cell.value);
  recalcCrossTransfer(source, target, touched, cleared, move);
  target.batch.invalidate();
  if (move) source.batch.invalidate();
}
