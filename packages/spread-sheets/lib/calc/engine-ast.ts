/**
 * Pure AST helpers for the calculation engine: name-reference detection, the
 * sheet-lifecycle reference transforms and the expression <-> AST conversion.
 * Moved out of `calc/engine.ts` unchanged.
 */

export { NAME_MARKERS, hasNameNodes, columnNumber } from './ast-names.ts';
export {
  renameSheetRefs,
  invalidateSheetRefs,
} from './ast-sheet-transforms.ts';
export type { PublicExpression } from './ast-public-expression.ts';
export { toExpression } from './ast-to-expression.ts';
export { fromExpression } from './ast-from-expression.ts';
