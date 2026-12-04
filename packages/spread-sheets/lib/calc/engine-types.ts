import type { Worksheet } from '../model.ts';
import { AstNode } from './parser.ts';
import { ScalarValue } from './values.ts';
import { EvalContext } from './evaluate.ts';
import type { CalcFunction } from './functions-api.ts';


export interface FormulaCell {
  key: string;
  sheet: Worksheet;
  row: number;
  col: number;
  ast: AstNode;
  text: string;
  order: number;
  value: ScalarValue;
  volatile: boolean;
  spill?: SpillInfo;
  cellDeps: string[];
  rangeDeps: RangeDep[];
  upstream?: FormulaCell[];
  upstreamVersion?: number;
  /**
   * Recalculation scratch stamps. `walkedAt` guards one dependents walk per
   * key inside one `collectDirty` run; `dirtyAt` marks membership in that run's
   * dirty set; `cycleAt` marks cycle membership from the newest cycle scan;
   * `doneAt` marks cells the newest topological pass has computed. A stamp is
   * valid only while it equals the engine's current token for that pass.
   */
  walkedAt?: number;
  dirtyAt?: number;
  cycleAt?: number;
  doneAt?: number;
  /** Scratch fields of the `findCycles` Tarjan scan; `cycScan` holds the scan token that makes them valid. */
  cycScan?: number;
  cycIndex?: number;
  cycLow?: number;
  cycIt?: number;
  cycOnStack?: boolean;
  context?: EvalContext;
  args?: import('./evaluate.ts').Args;
  /**
   * The user-registered functions this formula resolved when it was parsed.
   *
   * The trial keeps a parsed formula working after `removeCustomFunction` or
   * `clearCustomFunctions` - the value it produced stays cached and it keeps
   * evaluating with the function it was built with - and only a re-parsed
   * formula (a new `setFormula`, or `calculate(CalculationType.rebuild)`)
   * answers `#NAME?` for the removed name.
   */
  customs?: Map<string, CalcFunction>;
}

export interface SpillInfo {
  rowCount: number;
  colCount: number;
  cells: { sheet: Worksheet; row: number; col: number }[];
}

export interface RangeDep {
  sheetId: number;
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  /** The reference was written as a whole column (`A:A`) or whole row (`1:1`). */
  whole?: 'col' | 'row';
}

export interface RangeEntry extends RangeDep {
  id: string;
  key: string;
  long: boolean;
}

export interface Change {
  sheet: Worksheet;
  row: number;
  col: number;
  /** The engine key, carried along so dirty collection does not rebuild it. */
  key?: string;
}
