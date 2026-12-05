import type { CalcEngine, FormulaCell } from './engine.ts';
import type { Collected } from './introspect-types.ts';
import type { RefNode, NameNode, AstNode } from './parser.ts';

export function walkPrecedents(
  engine: CalcEngine,
  cell: FormulaCell,
  add: (item: Collected) => void,
  refNode: (node: RefNode) => void,
  nameNode: (node: NameNode) => void,
): void {
  const walk = (node: AstNode, operand = false): void => {
    switch (node.kind) {
      case 'ref':
        // The trial does not report a multi-cell range that a formula *uses as a
        // value* (`=A1:C3`, `=A1:C3*2`, `=-(A1:C3)`): the reference is consumed by
        // the implicit array, not read as a precedent. A range passed to a
        // function, or one side of a union or intersection, is reported.
        if (
          operand &&
          !node.wholeCol &&
          !node.wholeRow &&
          !node.colOnly &&
          !node.rowOnly &&
          (node.r2 > node.r1 || node.c2 > node.c1)
        )
          return;
        refNode(node);
        break;
      case 'name':
        nameNode(node);
        break;
      case 'structured': {
        const areas = engine.resolveStructuredAreas(
          node.table,
          node.spec,
          cell.sheet,
          cell.row,
          cell.col,
        );
        for (const area of areas ?? [])
          add({
            sheet: area.sheet,
            r1: area.r1,
            c1: area.c1,
            r2: area.r2,
            c2: area.c2,
            rows: false,
            cols: false,
          });
        break;
      }
      case 'range':
        walk(node.start, operand);
        walk(node.end, operand);
        break;
      case 'union':
        for (const part of node.parts) walk(part, false);
        break;
      case 'intersect':
        walk(node.left, false);
        walk(node.right, false);
        break;
      case 'binary':
        walk(node.left, true);
        walk(node.right, true);
        break;
      case 'unary':
      case 'percent':
        walk(node.operand, true);
        break;
      case 'paren':
        walk(node.inner, operand);
        break;
      case 'function':
        for (const arg of node.args) walk(arg, false);
        break;
      case 'array':
        for (const item of node.rows)
          for (const value of item) walk(value, false);
        break;
      case 'spill':
        walk(node.ref, operand);
        break;
      case 'call':
        walk(node.callee, operand);
        for (const arg of node.args) walk(arg, false);
        break;
      default:
        break;
    }
  };
  walk(cell.ast, true);
}
