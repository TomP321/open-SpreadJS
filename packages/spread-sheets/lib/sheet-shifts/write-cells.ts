import type { Worksheet } from '../worksheet.ts';
import type { AreaData, CellData } from '../sheet-common.ts';
import { Range, Style } from '../primitives.ts';
import { isBoundDataCell } from './bound-cell.ts';
import { adjustFormula } from '../range.ts';
import { materializeCopyStyle } from './copy-style.ts';
import { CopyToOptions } from './enums.ts';

export function writeTransferredCells(
  sheet: Worksheet,
  data: AreaData,
  from: Range,
  target: Range,
  tr: number,
  tc: number,
  option: number,
  move: boolean,
  materialize: boolean,
  boundWrite: boolean,
  flags: [keyof CellData, number][],
  cells: readonly (readonly [number, number, CellData])[],
): [number, number, { value?: unknown }][] {
  for (const [r, c, cell] of [...data.cells.entries()])
    if (target.contains(r, c) || (move && from.contains(r, c))) {
      for (const [key, flag] of flags) if (option & flag) delete cell[key];
      if (option & CopyToOptions.value) delete cell.formula;
      data.cells.set(r, c, Object.keys(cell).length ? cell : undefined);
    }
  const boundWrites: [number, number, { value?: unknown }][] = [];
  for (const [r, c, cell] of cells) {
    const nr = r - from.row + tr,
      nc = c - from.col + tc;
    const dest = sheet.ensure(nr, nc);
    if (option & CopyToOptions.formula && cell.formula) delete dest.value;
    const sourceHyperlink = cell.hyperlink;
    // TASK 136 (battery key ui-paste-over-table): bound target cells take the value through the
    // data source (via setValue), never as a cell-store literal.
    const bound =
      (option & CopyToOptions.value) !== 0 && isBoundDataCell(sheet, nr, nc);
    if (bound) boundWrites.push([nr, nc, cell]);
    // TASK 136b (probe `.probe/t136b/probe1.mjs` P1, P2 and `probe2.mjs` ui-cut-hl/ui-copy-hl):
    // the hyperlink flag MOVES the hyperlink on a move (the source loses it through the clearing
    // pass above) and keeps the source on a copy — also on the internal cut+paste path.
    for (const [key, flag] of flags)
      if (
        option & flag &&
        cell[key] !== undefined &&
        !(bound && (key === 'value' || key === 'formula')) &&
        !(boundWrite && key === 'value')
      ) {
        let transferredValue: unknown;
        if (key === 'formula' && !move) {
          transferredValue = sheet.calcEngine?.translateFormula
            ? sheet.calcEngine.translateFormula(
                String(cell[key]),
                nr - r,
                nc - c,
              )
            : adjustFormula(String(cell[key]), nr - r, nc - c);
        } else if (key === 'style' && materialize)
          transferredValue = materializeCopyStyle(cell[key]);
        else transferredValue = cell[key];
        Object.assign(dest, { [key]: transferredValue });
      }
    if (
      sourceHyperlink &&
      dest.hyperlink &&
      Object.prototype.hasOwnProperty.call(sourceHyperlink, '_fresh')
    )
      Object.defineProperty(dest.hyperlink, '_fresh', {
        value: true,
        enumerable: false,
        configurable: true,
      });
    // TASK 136 / 136b (probe P5/P7 in `.probe/t136b/probe1.mjs`): with the style bit EVERY
    // target position of the block gets the materialised cell style — also a mapped source cell
    // that carries no style record and also when the value/formula bits are off.
    if (materialize && option & CopyToOptions.style)
      dest.style = materializeCopyStyle(cell.style);
    // TASK 136 (battery keys ui-cut-paste-follow/ui-cut-span): the raw CUT move gives every target
    // cell a (runtime-only) style instance — the trial's getStyle then reports an empty style; it
    // is never serialised (see styleToJSON dropping empty styles).
    if (
      !materialize &&
      option & CopyToOptions.style &&
      dest.style === undefined
    ) {
      const bare = new Style();
      bare.font = '';
      dest.style = bare;
    }
    sheet.prune(nr, nc);
  }
  // TASK 136 (battery key ui-style-matrix, OFF dt.4.3 = style-only record): with the style bit
  // EVERY grid position of the block gets the materialised cell style, also positions whose
  // source was empty or covered by a merge.
  if (materialize && option & CopyToOptions.style) {
    const boundSet = new Set(boundWrites.map(([r, c]) => `${r}:${c}`));
    const written = new Set(
      cells
        .map(([r, c]) => `${r - from.row + tr}:${c - from.col + tc}`)
        .filter((key) => !boundSet.has(key)),
    );
    for (let r = 0; r < from.rowCount; r++)
      for (let c = 0; c < from.colCount; c++) {
        const nr = tr + r,
          nc = tc + c;
        if (
          written.has(`${nr}:${nc}`) ||
          nr >= sheet.getRowCount() ||
          nc >= sheet.getColumnCount()
        )
          continue;
        const source = data.cells.get(from.row + r, from.col + c);
        const dest = sheet.ensure(nr, nc);
        dest.style = materializeCopyStyle(source?.style ?? undefined);
        sheet.prune(nr, nc);
      }
  }
  return boundWrites;
}
