import type { CalcEngine, FormulaCell } from './engine.ts';
import type { AstNode } from './parser.ts';
import type { Worksheet } from '../worksheet.ts';
import { translateRefs } from './parser.ts';

export function registerNameDependencies(engine: CalcEngine, cell: FormulaCell, node: AstNode): void {
    const check = (name: string, sheet: Worksheet): void => {
      const info = engine.resolveName(name, sheet);
      if (!info) return;
      // A name stores its expression relative to the position it was declared at
      // and is re-based at every use. Both the evaluation (`Evaluator.evaluateName`)
      // and the dependency graph use the same re-based coordinates, which is what
      // the trial reports: an absolute name keeps its fixed range and is listed by
      // `getDependents` for the cells inside it, while a relative name only covers
      // the range around the cell that uses it (probe item `dep-name-mixed`).
      const r1c1 = engine.isR1C1();
      const ast = r1c1 ? info.ast : translateRefs(info.ast, cell.row - info.baseRow, cell.col - info.baseCol);
      // In R1C1 mode the parsed coordinates are offsets, so the re-basing happens
      // through the origin: the cell that uses the name.
      const originRow = r1c1 ? cell.row : undefined;
      const originCol = r1c1 ? cell.col : undefined;
      engine.registerNameRefs(cell, ast, originRow, originCol);
    };
    const walk = (current: AstNode): void => {
      switch (current.kind) {
        case 'name':
          if (!engine.isLocalVar(cell.ast, current.name)) {
            const sheet = current.sheet ? (engine.sheetFromName(current.sheet) ?? cell.sheet) : cell.sheet;
            check(current.name, sheet);
          }
          break;
        case 'binary':
          walk(current.left);
          walk(current.right);
          break;
        case 'unary':
        case 'percent':
          walk(current.operand);
          break;
        case 'paren':
          walk(current.inner);
          break;
        case 'range':
          walk(current.start);
          walk(current.end);
          break;
        case 'union':
          for (const part of current.parts) walk(part);
          break;
        case 'intersect':
          walk(current.left);
          walk(current.right);
          break;
        case 'function':
          for (const arg of current.args) walk(arg);
          break;
        case 'array':
          for (const row of current.rows) for (const value of row) walk(value);
          break;
        case 'spill':
          walk(current.ref);
          break;
        case 'call':
          walk(current.callee);
          for (const arg of current.args) walk(arg);
          break;
        default:
          break;
      }
    };
    walk(node);
}
