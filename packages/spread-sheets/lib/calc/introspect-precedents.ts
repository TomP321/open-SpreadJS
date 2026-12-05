import type { CalcEngine } from './engine.ts';
import type { Worksheet } from '../model.ts';
import type { CellsInfo, Collected } from './introspect-types.ts';
import { formulaCellAt } from './introspect-cell.ts';
import { WHOLE } from './introspect-types.ts';
import type { RefNode, NameNode } from './parser.ts';
import { translateRefs, collectRefs } from './parser.ts';
import { walkPrecedents } from './introspect-precedent-walk.ts';

/**
 * Collects every range a formula reads, in source order.
 *
 * Named ranges are resolved against the cell that uses them (a name stores its
 * expression relative to the position it was declared at and is re-based at
 * each use), structured (`Table1[Column]`) references resolve to their table
 * areas, and whole-column/whole-row references report the `-1` extent the trial
 * uses instead of the sheet's row and column counts.
 */
export function precedentsOf(
  engine: CalcEngine,
  sheet: Worksheet,
  row: number,
  col: number,
): CellsInfo[] {
  const cell = formulaCellAt(engine, sheet, row, col);
  if (!cell) return [];
  const found: Collected[] = [];
  const seen = new Set<string>();
  const nameOf = (target: Worksheet | string): string =>
    typeof target === 'string' ? target : target.name();
  const add = (item: Collected): void => {
    let { r1, c1, r2, c2 } = item;
    if (r1 > r2) [r1, r2] = [r2, r1];
    if (c1 > c2) [c1, c2] = [c2, c1];
    if (r1 === WHOLE && r2 !== WHOLE) r2 = WHOLE;
    if (c1 === WHOLE && c2 !== WHOLE) c2 = WHOLE;
    const key = `${nameOf(item.sheet)}:${r1}:${c1}:${r2}:${c2}`;
    if (seen.has(key)) return;
    seen.add(key);
    found.push({ ...item, r1, c1, r2, c2 });
  };
  const refNode = (node: RefNode): void => {
    let target: Worksheet | string = cell.sheet;
    if (node.external) {
      // The trial names an external precedent after the workbook it lives in:
      // `[Book1.xlsx]Sheet1`.
      const workbook = node.external.path
        ? `[${node.external.path}[${node.external.name}]]`
        : `[${node.external.name}]`;
      target = `${workbook}${node.external.sheet}`;
    } else if (node.sheet) {
      const other = engine.sheetFromName(node.sheet);
      target = other ?? node.sheet;
    }
    const rows = Boolean(node.wholeCol || node.colOnly);
    const cols = Boolean(node.wholeRow || node.rowOnly);
    let r1 = rows ? WHOLE : node.r1;
    let c1 = cols ? WHOLE : node.c1;
    let r2 = rows ? WHOLE : node.r2;
    let c2 = cols ? WHOLE : node.c2;
    if (!rows && !cols) {
      // A reference that reaches outside the grid (`A0:A2`) contributes only its
      // valid endpoint, the way the trial lists it.
      const startValid = r1 >= 0 && c1 >= 0;
      const endValid = r2 >= 0 && c2 >= 0;
      if (!startValid && !endValid) return;
      if (!startValid) {
        r1 = r2;
        c1 = c2;
      } else if (!endValid) {
        r2 = r1;
        c2 = c1;
      }
    }
    add({
      sheet: target,
      r1,
      c1,
      r2,
      c2,
      rows,
      cols,
    });
  };
  const nameNode = (node: NameNode): void => {
    if (engine.isLocalVar(cell.ast, node.name)) return;
    const context = node.sheet
      ? (engine.sheetFromName(node.sheet) ?? cell.sheet)
      : cell.sheet;
    const info = engine.resolveName(node.name, context);
    if (!info) return;
    const ast = engine.isR1C1()
      ? info.ast
      : translateRefs(
          info.ast,
          cell.row - info.baseRow,
          cell.col - info.baseCol,
        );
    for (const item of collectRefs(ast)) refNode(item);
  };
  walkPrecedents(engine, cell, add, refNode, nameNode);
  return found.map((item) => ({
    row: item.rows ? WHOLE : item.r1,
    col: item.cols ? WHOLE : item.c1,
    rowCount: item.rows ? WHOLE : item.r2 - item.r1 + 1,
    colCount: item.cols ? WHOLE : item.c2 - item.c1 + 1,
    sheetName: nameOf(item.sheet),
  }));
}
