import { type Worksheet } from '../worksheet.ts';
import { ScalarValue, AreaRef, Value, EvalEnvironment } from './values.ts';
import { AstNode } from './parser.ts';

/** Services the evaluator needs from the workbook. */
export interface EvalHost {
  getCellValue(sheet: Worksheet, row: number, col: number): ScalarValue;
  getSpillRange(
    sheet: Worksheet,
    row: number,
    col: number,
  ): AreaRef | undefined;
  resolveName(
    name: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): { ast: AstNode; baseRow: number; baseCol: number } | undefined;
  /** Custom or built-in function lookup. */
  getCustomFunction(
    name: string,
    sheet: Worksheet,
  ): CustomFunctionLike | undefined;
  /** SparklineEx formula functions registered through `Workbook.addSparklineEx`. */
  getSparklineFunction?(name: string): CustomFunctionLike | undefined;
  /**
   * The user-registered function the formula cell bound when its formula was
   * parsed. The trial keeps such a formula working after the registration was
   * removed; only a re-parsed formula answers `#NAME?`.
   */
  boundFunction?(
    name: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): CustomFunctionLike | undefined;
  sheetFromName(name: string): Worksheet | undefined;
  isR1C1(): boolean;
  allowDynamicArray(): boolean;
  hasFormula(sheet: Worksheet, row: number, col: number): boolean;
  getFormulaText(sheet: Worksheet, row: number, col: number): string | null;
  resolveStructured?(
    table: string,
    spec: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): Value;
  resolveTableName?(name: string, sheet: Worksheet): Value | undefined;
  workbookIndex(sheet: Worksheet): number;
  sheetCount(): number;
  /** Loaded values of one sheet of a referenced workbook (`[Book1.xlsx]Sheet1!A1`). */
  externalValues?(
    name: string,
    sheetName: string,
  ): Map<number, Map<number, unknown>> | undefined;
}

/** Minimal structural type of the public custom Function class. */
export interface CustomFunctionLike {
  name: string;
  minArgs: number;
  maxArgs: number;
  evaluate(...args: unknown[]): unknown;
  acceptsArray?(index: number): boolean;
  acceptsError?(index: number): boolean;
  acceptsReference?(index: number): boolean;
  acceptsMissingArgument?(index: number): boolean;
  isBranch?(): boolean;
  isContextSensitive?(): boolean;
  isVolatile?(): boolean;
  findTestArgument?(): number;
  findBranchArgument?(result: unknown): number;
}

export interface EvalContext {
  host: EvalHost;
  sheet: Worksheet;
  row: number;
  col: number;
  arrayMode: boolean;
  env?: EvalEnvironment;
  /** Cells currently being evaluated; reads return their cached values. */
  calculating?: Set<string>;
}
