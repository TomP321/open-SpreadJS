import { type EvaluatorState } from './evaluate-state.ts';
import { RefNode } from './parser.ts';
import { type EvalContext } from './evaluate-types.ts';
import { Value, error, ErrorCode, ReferenceValue } from './values.ts';

export function resolveRef(this: EvaluatorState, node: RefNode, ctx: EvalContext): Value {
    if (node.external) return this.resolveExternalRef(node);
    let sheet = ctx.sheet;
    if (node.sheet) {
      const found = this.host.sheetFromName(node.sheet);
      if (!found) return error(ErrorCode.ref);
      sheet = found;
    }
    const cached = node._cache;
    // cacheRef stores a ReferenceValue in the AST cache, whose payload type is unknown.
    if (cached && cached.sheet === sheet && cached.rows === sheet.getRowCount() && cached.cols === sheet.getColumnCount())
      return cached.value as Value;
    const r1c1 = this.host.isR1C1();
    let r1 = node.r1Rel && r1c1 ? ctx.row + node.r1 : node.r1;
    let r2 = node.r2Rel && r1c1 ? ctx.row + node.r2 : node.r2;
    let c1 = node.c1Rel && r1c1 ? ctx.col + node.c1 : node.c1;
    let c2 = node.c2Rel && r1c1 ? ctx.col + node.c2 : node.c2;
    if (node.rowOnly) {
      const rowCount = sheet.getRowCount();
      const colCount = sheet.getColumnCount();
      return new ReferenceValue([
        {
          sheet,
          r1: Math.max(0, Math.min(r1, r2)),
          c1: 0,
          r2: Math.min(rowCount - 1, Math.max(r1, r2)),
          c2: Math.max(0, colCount - 1),
          wholeRow: true,
        },
      ]);
    }
    if (node.colOnly) {
      const rowCount = sheet.getRowCount();
      const colCount = sheet.getColumnCount();
      return new ReferenceValue([
        {
          sheet,
          r1: 0,
          c1: Math.max(0, Math.min(c1, c2)),
          r2: Math.max(0, rowCount - 1),
          c2: Math.min(colCount - 1, Math.max(c1, c2)),
          wholeCol: true,
        },
      ]);
    }
    if (node.wholeRow) {
      const rowCount = sheet.getRowCount();
      const colCount = sheet.getColumnCount();
      const start = Math.max(0, Math.min(r1, r2));
      const end = Math.min(rowCount - 1, Math.max(r1, r2));
      if (start > end) return error(ErrorCode.ref);
      return this.cacheRef(node, sheet, new ReferenceValue([
        {
          sheet,
          r1: start,
          c1: 0,
          r2: end,
          c2: Math.max(0, colCount - 1),
          wholeRow: true,
          abs: [node.r1Abs, node.c1Abs, node.r2Abs, node.c2Abs],
        },
      ]));
    }
    if (node.wholeCol) {
      const rowCount = sheet.getRowCount();
      const colCount = sheet.getColumnCount();
      const start = Math.max(0, Math.min(c1, c2));
      const end = Math.min(colCount - 1, Math.max(c1, c2));
      if (start > end) return error(ErrorCode.ref);
      return this.cacheRef(node, sheet, new ReferenceValue([
        {
          sheet,
          r1: 0,
          c1: start,
          r2: Math.max(0, rowCount - 1),
          c2: end,
          wholeCol: true,
          abs: [node.r1Abs, node.c1Abs, node.r2Abs, node.c2Abs],
        },
      ]));
    }
    // Normalise reversed references like Excel does.
    if (r1 > r2) [r1, r2] = [r2, r1];
    if (c1 > c2) [c1, c2] = [c2, c1];
    if (r1 < 0 || c1 < 0) return error(ErrorCode.ref);
    return this.cacheRef(node, sheet, new ReferenceValue([
      {
        sheet,
        r1,
        c1,
        r2,
        c2,
        abs: [node.r1Abs, node.c1Abs, node.r2Abs, node.c2Abs],
      },
    ]));
  }
