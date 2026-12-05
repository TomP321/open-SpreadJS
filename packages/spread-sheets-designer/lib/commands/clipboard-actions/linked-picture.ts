import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Workbook } from '../../core-internals.ts';
import { internals, shapesOf } from '../../core-internals.ts';
import { activeSheet, topCell } from '../base.ts';
import { rangeToPixels } from '../insert.ts';
import { columnLabel, sheetQuote } from './reference.ts';

/**
 * Paste ▸ Linked Picture (TASK 77 probe `.probe/t77/run/t77-paste.json`): the paste changes NO
 * cells and writes no styles — the trial inserts a camera shape named `Picture N` whose reference
 * is the copied SOURCE range in absolute A1 form (`=Data!$B$1:$E$2`), placed at the paste target
 * and sized to the source range's pixel extent. Our core keeps camera shapes in its own flat
 * shape JSON (the recorded core serialization gap every shape-gallery command is compared through
 * the public accessors for), so the inserted shape is behavior-parity, not byte-parity.
 */
export function insertLinkedPicture(d: Designer): void {
  const sheet = activeSheet(d);
  const source = internals(sheet)._clipboardSource?.();
  if (!source) return;
  const wb: Workbook = d.getWorkbook();
  const sourceSheet =
    wb.sheets.find((item) => item.name() === source.sheetName) ?? sheet;
  const reference = `=${sheetQuote(sourceSheet.name())}!$${columnLabel(source.col)}$${source.row + 1}:$${columnLabel(source.col + source.colCount - 1)}$${source.row + source.rowCount}`;
  const box = rangeToPixels(sourceSheet, {
    row: source.row,
    col: source.col,
    rowCount: source.rowCount,
    colCount: source.colCount,
  });
  const at = topCell(sheet);
  /* Trial geometry (TASK 77 probes .probe/t77/run/t77-picture.json / t77-picture-anchor.json,
   * measured on both sides): the picture sits 20 px right and 20 px down from the paste target's
   * top-left cell — a constant offset, proven by making the target row 30 px tall: the trial kept
   * y = target top + 20 (its anchor startPoint carries the offset, normalized to the next row at
   * default heights: `{row: at.row + 1, col: at.col, rowOffset: 0, colOffset: 20}` for a 20 px
   * row) — and spans the SOURCE range's pixels plus the 1 px gridline on its right and bottom
   * (source B1:E2 = 248x40 into target B5 gave x=130, y=100, w=249, h=41 on the compare
   * workbook's 110/62 px columns and 20 px rows). Our core keeps camera shapes in its own flat
   * shape JSON (the recorded core serialization gap every shape-gallery command is compared
   * through the public accessors for), so the inserted shape is behavior-parity, not byte-parity. */
  const origin = rangeToPixels(sheet, {
    row: at.row,
    col: at.col,
    rowCount: 1,
    colCount: 1,
  });
  const name = shapesOf(sheet).uniqueName(d.nextShapeName('Picture'));
  const shape = shapesOf(sheet).addCameraShape(
    name,
    reference,
    origin.x + 20,
    origin.y + 20,
    box.width + 1,
    box.height + 1,
  );
  /* Trial answer of `allowResize()` on this shape is the numeric 0 (not `false`), and the shape
   * serializes it as such; the designer writes the trial's own value (core stores it verbatim). */
  shape.allowResize(0);
  d.invalidate();
}
