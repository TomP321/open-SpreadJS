import type { Worksheet } from '../model.ts';
import { AstNode } from './parser.ts';
import { AreaRef, Value } from './values.ts';
import {
  parseStructuredSpec,
  resolveStructured,
  resolveStructuredAreas,
  validateStructured,
} from './engine-structured.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineStructuredOperationsMethods {
  /** Parses a structured reference spec into tokens. */
  parseStructuredSpec(spec: string): {
    special: string[];
    columns: string[];
    columnRange: [string, string] | null;
    thisRow: boolean;
  };
  /** Excel resolves an unqualified `[Column]` reference against the table that
   *  contains the formula cell (falling back to the sheet's single table). */
  implicitTableName(sheet: Worksheet, row: number, col: number): string;
  /** Resolves a structured reference to sheet areas. */
  resolveStructuredAreas(
    table: string,
    spec: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): AreaRef[] | undefined;
  /** Evaluation hook for structured references. */
  resolveStructured(
    table: string,
    spec: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): Value;
  /** Validates structured references in a formula. */
  validateStructured(
    ast: AstNode,
    sheet: Worksheet,
    row: number,
    col: number,
  ): void;
}

export const engineStructuredOperationsMethods: EngineStructuredOperationsMethods &
  ThisType<CalcEngine> = {
  parseStructuredSpec(spec: string): {
    special: string[];
    columns: string[];
    columnRange: [string, string] | null;
    thisRow: boolean;
  } {
    return parseStructuredSpec(this, spec);
  },

  implicitTableName(sheet: Worksheet, row: number, col: number): string {
    const tables = sheet.tables?.all() ?? [];
    const containingTable = tables.find((table) =>
      table.range().contains(row, col),
    );
    if (containingTable) return String(containingTable.name());
    if (tables.length === 1) return String(tables[0]!.name());
    return '';
  },

  resolveStructuredAreas(
    table: string,
    spec: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): AreaRef[] | undefined {
    return resolveStructuredAreas(this, table, spec, sheet, row, col);
  },

  resolveStructured(
    table: string,
    spec: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): Value {
    return resolveStructured(this, table, spec, sheet, row, col);
  },

  validateStructured(
    ast: AstNode,
    sheet: Worksheet,
    row: number,
    col: number,
  ): void {
    validateStructured(this, ast, sheet, row, col);
  },
};
