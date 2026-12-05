import type { Worksheet } from '../model.ts';
import { Value, ReferenceValue } from './values.ts';
import {
  registerStructuredDependencies,
  registerTableNameDependencies,
} from './engine-structured.ts';
import { addRangeDependency } from './engine-deps.ts';
import type { FormulaCell } from './engine-types.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineTableDependenciesMethods {
  addRangeDependency(
    cell: FormulaCell,
    sheet: Worksheet,
    r1: number,
    c1: number,
    r2: number,
    c2: number,
    whole?: 'col' | 'row',
  ): void;
  /** Resolves a bare table name to its data range. */
  resolveTableName(name: string, sheet: Worksheet): Value | undefined;
  registerTableNameDependencies(cell: FormulaCell): void;
  registerStructuredDependencies(cell: FormulaCell): void;
  /** Rebuilds formulas after table definitions changed. */
  tablesChanged(): void;
}

export const engineTableDependenciesMethods: EngineTableDependenciesMethods &
  ThisType<CalcEngine> = {
  addRangeDependency(
    cell: FormulaCell,
    sheet: Worksheet,
    r1: number,
    c1: number,
    r2: number,
    c2: number,
    whole?: 'col' | 'row',
  ): void {
    addRangeDependency(this, cell, sheet, r1, c1, r2, c2, whole);
  },

  resolveTableName(name: string, sheet: Worksheet): Value | undefined {
    const table = sheet.tables?.findByName(name);
    if (!table) return undefined;
    const data = table.dataRange();
    return new ReferenceValue([
      {
        sheet,
        r1: data.row,
        c1: data.col,
        r2: data.row + data.rowCount - 1,
        c2: data.col + data.colCount - 1,
      },
    ]);
  },

  registerTableNameDependencies(cell: FormulaCell): void {
    registerTableNameDependencies(this, cell);
  },

  registerStructuredDependencies(cell: FormulaCell): void {
    registerStructuredDependencies(this, cell);
  },

  tablesChanged(): void {
    /* TASK 141 (performance regression check): a table-touching cell write (e.g. editing a table
     * header cell — TASK 132 renames the bound column and calls `_tablesChanged`) ran a FULL
     * dependency-graph rebuild + recalculation: scanning every stored cell of every sheet
     * (`.probe/t141/p-recalc.cpuprofile`: editing one Elenco header cell rebuilt the graph of the
     * 50k-row sheet → the parameter-cell recalc went 98 ms at TASK 119 to 441-513 ms). Only
     * formulas can depend on a table definition, and only through STRUCTURED references — whose
     * text always contains '[' — so a workbook without bracketed formula text needs no rebuild;
     * the graph and its cached values stay exactly as they are. */
    if (!this.bracketFormulaCount) return;
    this.rebuildFormulas(true);
  },
};
