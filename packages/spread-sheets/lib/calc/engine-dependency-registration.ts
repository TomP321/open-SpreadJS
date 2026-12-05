import type { Worksheet } from '../model.ts';
import { AstNode, RefNode, collectRefs, containsFunction } from './parser.ts';
import { NAME_MARKERS, hasNameNodes } from './engine-ast.ts';
import {
  installFormula,
  isLocalVar,
  isVolatileAst,
  registerNameDependencies,
  registerRef,
} from './engine-deps.ts';
import type { FormulaCell } from './engine-types.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineDependencyRegistrationMethods {
  installFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    ast: AstNode,
    text: string,
    preserveValue: boolean,
    key?: string,
  ): void;
  isVolatileAst(ast: AstNode, sheet: Worksheet): boolean;
  registerDependencies(cell: FormulaCell): void;
  registerNameDependencies(cell: FormulaCell, node: AstNode): void;
  /**
   * Registers the references a defined name resolves to. `node` is the name's
   * expression already re-based at the cell that uses it (`A1`-style names are
   * shifted, `R1C1`-style names keep their offsets and resolve through the
   * origin, which is that same cell).
   */
  registerNameRefs(
    cell: FormulaCell,
    node: AstNode,
    originRow?: number,
    originCol?: number,
  ): void;
  /** Detects whether a name is a LET/LAMBDA parameter (not a sheet name). */
  isLocalVar(ast: AstNode, name: string): boolean;
  registerRef(
    cell: FormulaCell,
    node: RefNode,
    baseRow?: number,
    baseCol?: number,
  ): void;
}

export const engineDependencyRegistrationMethods: EngineDependencyRegistrationMethods &
  ThisType<CalcEngine> = {
  installFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    ast: AstNode,
    text: string,
    preserveValue: boolean,
    key?: string,
  ): void {
    installFormula(this, sheet, row, col, ast, text, preserveValue, key);
  },

  isVolatileAst(ast: AstNode, sheet: Worksheet): boolean {
    return isVolatileAst(this, ast, sheet);
  },

  registerDependencies(cell: FormulaCell): void {
    const refs = collectRefs(cell.ast);
    for (const ref of refs) this.registerRef(cell, ref);
    this.registerStructuredDependencies(cell);
    this.registerTableNameDependencies(cell);
    // Names may contain their own references; register those too.
    if (containsFunction(cell.ast, NAME_MARKERS) || hasNameNodes(cell.ast))
      this.registerNameDependencies(cell, cell.ast);
  },

  registerNameDependencies(cell: FormulaCell, node: AstNode): void {
    registerNameDependencies(this, cell, node);
  },

  registerNameRefs(
    cell: FormulaCell,
    node: AstNode,
    originRow?: number,
    originCol?: number,
  ): void {
    for (const ref of collectRefs(node))
      this.registerRef(cell, ref, originRow, originCol);
  },

  isLocalVar(ast: AstNode, name: string): boolean {
    return isLocalVar(this, ast, name);
  },

  registerRef(
    cell: FormulaCell,
    node: RefNode,
    baseRow?: number,
    baseCol?: number,
  ): void {
    registerRef(this, cell, node, baseRow, baseCol);
  },
};
