import type { Worksheet } from '../model.ts';
import { Value } from './values.ts';
import { EvalContext } from './evaluate.ts';
import {
  collectDirty,
  dependentsOf,
  formulasInRange,
  upstreamFormulas,
} from './engine-deps.ts';
import {
  applyArrayFormula,
  computeFormula,
  detachSpillCell,
  evaluateFormula,
  findCycles,
  solveCircular,
} from './engine-eval.ts';
import type { FormulaCell, RangeDep, Change } from './engine-types.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineEvaluationOperationsMethods {
  collectDirty(
    all: boolean,
    changes?: Change[],
    onlySheet?: Worksheet,
  ): Set<string>;
  dependentsOf(key: string): string[];
  /** Formula cells inside a dependency range, using the sparse position index. */
  formulasInRange(dep: RangeDep): FormulaCell[];
  upstreamFormulas(cell: FormulaCell): FormulaCell[];
  evaluateFormula(key: string, done: Set<string>, deferred: Set<string>): void;
  computeFormula(cell: FormulaCell): void;
  /** Writes a legacy array formula result over its fixed range. */
  applyArrayFormula(
    cell: FormulaCell,
    result: Value,
    range: { rowCount: number; colCount: number },
  ): void;
  contextFor(
    sheet: Worksheet,
    row: number,
    col: number,
    arrayMode?: boolean,
  ): EvalContext;
  findCycles(dirty: Set<string>): void;
  solveCircular(forward?: boolean): void;
  detachSpillCell(
    sheet: Worksheet,
    row: number,
    col: number,
    keepValue: boolean,
  ): void;
}

export const engineEvaluationOperationsMethods: EngineEvaluationOperationsMethods &
  ThisType<CalcEngine> = {
  collectDirty(
    all: boolean,
    changes: Change[] = [],
    onlySheet?: Worksheet,
  ): Set<string> {
    return collectDirty(this, all, changes, onlySheet);
  },

  dependentsOf(key: string): string[] {
    return dependentsOf(this, key);
  },

  formulasInRange(dep: RangeDep): FormulaCell[] {
    return formulasInRange(this, dep);
  },

  upstreamFormulas(cell: FormulaCell): FormulaCell[] {
    return upstreamFormulas(this, cell);
  },

  evaluateFormula(key: string, done: Set<string>, deferred: Set<string>): void {
    evaluateFormula(this, key, done, deferred);
  },

  computeFormula(cell: FormulaCell): void {
    computeFormula(this, cell);
  },

  applyArrayFormula(
    cell: FormulaCell,
    result: Value,
    range: { rowCount: number; colCount: number },
  ): void {
    applyArrayFormula(this, cell, result, range);
  },

  contextFor(
    sheet: Worksheet,
    row: number,
    col: number,
    arrayMode = false,
  ): EvalContext {
    return {
      host: this,
      sheet,
      row,
      col,
      arrayMode: arrayMode && this.allowDynamicArray(),
    };
  },

  findCycles(dirty: Set<string>): void {
    findCycles(this, dirty);
  },

  solveCircular(forward = false): void {
    solveCircular(this, forward);
  },

  detachSpillCell(
    sheet: Worksheet,
    row: number,
    col: number,
    keepValue: boolean,
  ): void {
    detachSpillCell(this, sheet, row, col, keepValue);
  },
};
