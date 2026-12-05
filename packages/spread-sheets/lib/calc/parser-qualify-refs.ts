import type { AstNode } from './ast.ts';
import { parseFormula } from './parser-grammar.ts';
import { astToText } from './parser-render.ts';

/**
 * TASK 134 (battery 2 `st.names`, battery 4 `name.namesJSON`, probes `wbRef`/`cross`): the trial's
 * JSON qualifies every SAME-SHEET, UNQUALIFIED reference inside a custom name's expression with
 * the owning sheet — `SUM(A1:A5)` is stored as `SUM(Sheet1!A1:A5)`, an expression without any
 * reference (`42`, `"hi"`) keeps its bare text, and workbook-scoped names get the dangling `!`
 * the trial writes for them.
 */
export function qualifyFormulaRefs(
  text: string,
  sheetName: string,
  r1c1 = false,
): string {
  try {
    const visit = (node: AstNode): AstNode => {
      if (node.kind === 'error') {
        // The trial qualifies a stored `#REF!` too: `Sheet1!#REF!` (battery 2 `deleteCol`).
        return { kind: 'name', name: node.value, sheet: sheetName };
      }
      if (node.kind === 'ref') {
        if (node.external) return node;
        // TASK 146 (defineName battery): workbook-scoped names render their refs with the trial's
        // dangling `!` (`!$B$2:$C$5`); a sheet name of `''` cannot render, so mark the node bare.
        if (!node.sheet)
          return {
            ...node,
            sheet: sheetName,
            ...(sheetName === '' ? { bare: true } : {}),
          };
        if (node.sheet === sheetName) return { ...node, sheet: '' };
        return node;
      }
      switch (node.kind) {
        case 'range':
          return { ...node, start: visit(node.start), end: visit(node.end) };
        case 'union':
          return { ...node, parts: node.parts.map(visit) };
        case 'intersect':
          return { ...node, left: visit(node.left), right: visit(node.right) };
        case 'binary':
          return { ...node, left: visit(node.left), right: visit(node.right) };
        case 'unary':
          return { ...node, operand: visit(node.operand) };
        case 'percent':
          return { ...node, operand: visit(node.operand) };
        case 'paren':
          return { ...node, inner: visit(node.inner) };
        case 'function':
          return { ...node, args: node.args.map(visit) };
        case 'spill':
          return { ...node, ref: visit(node.ref) };
        case 'call':
          return {
            ...node,
            callee: visit(node.callee),
            args: node.args.map(visit),
          };
        default:
          return node;
      }
    };
    return astToText(visit(parseFormula(text, { r1c1 })), { r1c1 });
  } catch {
    return text;
  }
}
