import type { SparklineFunctionEntry } from '../features/sparkline-ex.ts';
import type { Workbook, Worksheet } from '../model.ts';
import { AstNode } from './parser.ts';
import { EvalHost, Evaluator } from './evaluate.ts';
import type { CalcFunction } from './functions-api.ts';
import type { FormulaCell, RangeEntry, Change } from './engine-types.ts';
import { installEngineMethods } from './engine-methods.ts';
import './functions/index.ts';

export type {
  FormulaCell,
  SpillInfo,
  RangeDep,
  RangeEntry,
  Change,
} from './engine-types.ts';

/**
 * Calculation engine: dependency tracking, incremental recalculation, dynamic
 * array spills and iterative circular reference solving.
 */
export class CalcEngine implements EvalHost {
  readonly workbook: Workbook;
  readonly evaluator: Evaluator;
  sheetIds = new WeakMap<Worksheet, number>();
  nextSheetId = 1;
  readonly formulas = new Map<string, FormulaCell>();
  readonly bySheet = new Map<number, Map<string, FormulaCell>>();
  /** Reverse edges for exact single-cell dependencies: a lone dependent is stored as the key itself, multiple ones as a Set. */
  readonly cellDependents = new Map<string, string | Set<string>>();
  readonly rangeEntries = new Map<string, RangeEntry>();
  readonly rowBuckets = new Map<number, Map<number, Set<RangeEntry>>>();
  readonly longRanges = new Map<number, RangeEntry[]>();
  readonly pending: Change[] = [];
  readonly cycleCells = new Set<string>();
  readonly volatileCells = new Set<string>();
  readonly customFunctions = new Map<string, CalcFunction>();
  readonly sheetFunctions = new WeakMap<Worksheet, Map<string, CalcFunction>>();
  readonly globalFunctions = new Map<string, CalcFunction>();
  /** SparklineEx registrations (`Workbook.addSparklineEx`). */
  readonly sparklineFunctions = new Map<string, SparklineFunctionEntry>();
  readonly nameCache = new Map<
    string,
    { text: string; r1c1: boolean; ast: AstNode }
  >();
  readonly spillOwners = new Map<string, string>();
  readonly spillTouched = new Set<string>();
  /** Formula keys per sheet column/row (a lone key is stored as the string itself, several as a Set). */
  readonly formulaColumns = new Map<
    number,
    Map<number, string | Set<string>>
  >();
  readonly columnRanges = new Map<number, Map<number, Set<RangeEntry>>>();
  readonly singleRowRanges = new Map<number, Map<number, Set<RangeEntry>>>();
  readonly formulaRows = new Map<number, Map<number, string | Set<string>>>();
  graphVersion = 0;
  /**
   * Memo of `formulasInRange` results keyed by the range dep, valid only while
   * `rangeMemoVersion === graphVersion`. Bulk-loaded sheets repeat identical
   * wide deps (e.g. 16k formulas all reading one $W$1:$X$500 table); without
   * the memo every topo build re-scans the full row span of each occurrence.
   */
  readonly rangeDepMemo = new Map<string, FormulaCell[]>();
  rangeMemoVersion = -1;
  /** findCycles scratch: token of the newest Tarjan scan and the graph version it fully covered. */
  cycleScanToken = 0;
  cycleScanVersion = -1;
  /** All cycle members of the full formula graph at `cycleScanVersion` (Tarjan scratch lives on the cells). */
  cachedCycles = new Set<string>();
  /**
   * Every formula cell in evaluation order (dependencies before dependents),
   * produced as a side effect of the full-graph Tarjan scan and valid while
   * `topoVersion === graphVersion`. SCC members are appended together, so a
   * cycle is a contiguous block that the caller can detect with `cycleAt`.
   */
  topoOrder: FormulaCell[] | undefined;
  topoVersion = -1;
  /** Tokens for the numeric scratch stamps (`dirtyAt`, `walkedAt`, `doneAt`, `cycleAt`). */
  dirtyToken = 0;
  doneToken = 0;
  cycleToken = 0;
  recalculating = false;
  minimal = false;
  orderCounter = 0;
  /** TASK 141: number of registered formulas whose text contains '[' (possible structured references). */
  bracketFormulaCount = 0;
  lastParsed:
    | { text: string; r1c1: boolean; ast: AstNode; language?: string }
    | undefined;
  nameDepth = 0;
  constructor(workbook: Workbook) {
    this.workbook = workbook;
    this.evaluator = new Evaluator(this);
  }
  r1c1Cache: boolean | undefined;
  dynamicCache: boolean | undefined;
  /**
   * Manual calculation mode (`Workbook.options.calculationMode = manual`). Edits only mark cells dirty
   * (`manualDirty`); a formula cell that was just written is still evaluated on its own. The marked
   * cells are recalculated by `calculate()` (all / minimal), never by an edit or `recalcAll()`.
   */
  manual = false;
  private manualDirty = new Map<string, Change>();
}

installEngineMethods(CalcEngine.prototype);
