/**
 * Conditional-formatting conditions shared by conditional formatting, data
 * validation and row filters. Conditions compare a candidate value with a
 * literal, another cell, a formula or a list source.
 */
import { asRecord } from '../object-access.ts';
import { evaluateCondition } from './condition-evaluate.ts';
import { type JsonRecord, deserializeValue } from '../serialization.ts';
import { Range } from '../primitives.ts';
import { ConditionType } from './condition-enums.ts';
import { normalizeRuleFormula } from './condition-formula-normalize.ts';
import { conditionToJSON } from './condition-json-write.ts';
import { readConditionJSON } from './condition-json-read.ts';
import { conditionExpected } from './condition-expected.ts';
import { conditionValidList } from './condition-list.ts';

import type { Worksheet } from '../worksheet.ts';

export type EvalHost = Worksheet;
export { flattenValues } from './condition-list.ts';

/**
 * Predicato condiviso fra validazione, filtri e formattazione condizionale. Il tipo di
 * condizione determina come interpretare gli operandi; le formule sono calcolate nel foglio di lavoro.
 * @remarks Parziale: la valutazione delle relazioni combina sempre le due condizioni con AND,
 * anche se si richiede OR. I tipi di condizione non supportati (tra cui uniqueCondition) restituiscono false.
 */
export class Condition {
  /** Public constructor signature: (conditionType, args). */
  constructor(conditionType: number, args: JsonRecord = {}) {
    this.conType = Number(conditionType);
    this.args = { ...args };
    if (args.compareType !== undefined) this.cmp = Number(args.compareType);
    if (args.ignoreCase !== undefined) this.ignoreCase_ = !!args.ignoreCase;
    if (args.useWildCards !== undefined) this.wildCards_ = !!args.useWildCards;
    // Public args carry condition instances; keep raw operands rather than introducing validation.
    if (args.item1 !== undefined) this.one = args.item1 as Condition;
    if (args.item2 !== undefined) this.two = args.item2 as Condition;
  }
  private conType: number;
  private args: JsonRecord;
  private cmp?: number;
  private one?: Condition;
  private two?: Condition;
  private ranges_: Range[] = [];
  private ignoreBlank_ = false;
  private ignoreCase_ = false;
  private wildCards_ = true;
  private precise_ = false;
  private treatNullAsZero_ = false;
  private baseRow_ = 0;
  private baseColumn_ = 0;
  /** Column pool for dynamic filter conditions (average/top-10), set by the row filter. */
  private filterRange_?: Range;

  /** Internal (non-API): points a dynamic average/top-10 condition at the filtered column. */
  _setFilterColumnRange(range: Range | undefined): void {
    this.filterRange_ = range;
  }

  /** Crea una condizione di elenco da valori letterali separati da virgole, rimuovendo gli spazi ai bordi di ciascun valore. */
  static fromSource(expected: string): Condition {
    return new Condition(ConditionType.areaCondition!, { expected });
  }
  /** Crea una condizione di elenco i cui valori sono ricavati da un intervallo o da una formula tramite il valutatore. */
  static fromFormula(formula: string): Condition {
    return new Condition(ConditionType.areaCondition!, {
      expected: '',
      formula: normalizeRuleFormula(formula),
    });
  }
  /** Day-of-month condition (1-31). */
  static fromDay(day: number): Condition {
    return new Condition(ConditionType.dateExCondition!, {
      expectTypeId: 5,
      expected: day,
    });
  }
  /** Month condition; the trial stores/evaluates the zero-based month index. */
  static fromMonth(month: number): Condition {
    return new Condition(ConditionType.dateExCondition!, {
      expectTypeId: 3,
      expected: month,
    });
  }
  /** Quarter condition; the trial uses QuarterType (0 = January-March). */
  static fromQuarter(quarter: number): Condition {
    return new Condition(ConditionType.dateExCondition!, {
      expectTypeId: 2,
      expected: quarter,
    });
  }
  /** Week condition; the trial matches the day of week (Sunday = 0). */
  static fromWeek(week: number): Condition {
    return new Condition(ConditionType.dateExCondition!, {
      expectTypeId: 4,
      expected: week,
    });
  }
  /** Year condition; `expected` is the full calendar year. */
  static fromYear(year: number): Condition {
    return new Condition(ConditionType.dateExCondition!, {
      expectTypeId: 1,
      expected: year,
    });
  }
  static fromJSON(data: unknown): Condition {
    // Object inputs remain raw JSON records, including custom record shapes.
    const json = data && typeof data === 'object' ? asRecord(data) : {};
    // Deserialization preserves the condition record shape for the public constructor.
    const condition = new Condition(
      Number(json.conType ?? 0),
      asRecord(deserializeValue(json)),
    );
    condition.readJSON(json);
    return condition;
  }

  private cachedValue<T>(key: string, get: () => T): T {
    // Cache values are stored under the caller-selected key; the caller supplies the expected type.
    if (this.args[key] !== undefined) return this.args[key] as T;
    const value = get();
    this.args[key] = value;
    return value;
  }

  /** Legge o imposta l’operatore del tipo di condizione; se non impostato può restituire undefined. */
  compareType(value?: number): number | this {
    if (value === undefined) return this.cmp!;
    this.cmp = value;
    return this;
  }
  expected(value?: unknown): unknown {
    if (value === undefined) return this.cachedValue('expected', () => '');
    this.args.expected = value;
    return this;
  }
  /** Legge o imposta la formula normalizzata; se il primo argomento è numerico memorizza invece le coordinate di base con indici da zero. */
  formula(formulaOrBaseRow?: string | number, baseColumn?: number): unknown {
    if (typeof formulaOrBaseRow === 'number') {
      this.baseRow_ = formulaOrBaseRow;
      this.baseColumn_ = baseColumn ?? 0;
      return this;
    }
    if (formulaOrBaseRow === undefined) return this.args.formula ?? '';
    // TASK 89: store the canonical English form of a formula typed in the active
    // language package; the rule's evaluation and translation stay English-grammar.
    this.args.formula = normalizeRuleFormula(String(formulaOrBaseRow));
    return this;
  }
  /** Accetta subito i valori vuoti e propaga l’impostazione alle condizioni figlie. */
  ignoreBlank(value?: boolean): boolean | this {
    if (value === undefined) return this.ignoreBlank_;
    this.ignoreBlank_ = !!value;
    this.args.ignoreBlank = !!value;
    this.one?.ignoreBlank(value);
    this.two?.ignoreBlank(value);
    return this;
  }
  ignoreCase(value?: boolean): boolean | this {
    if (value === undefined) return this.ignoreCase_;
    this.ignoreCase_ = !!value;
    return this;
  }
  useWildCards(value?: boolean): boolean | this {
    if (value === undefined) return this.wildCards_;
    this.wildCards_ = !!value;
    return this;
  }
  /** Per le condizioni sulle date richiede il confronto del timestamp anziché del solo giorno di calendario UTC. */
  preciseCompareDate(value?: boolean): boolean | this {
    if (value === undefined) return this.precise_;
    this.precise_ = !!value;
    return this;
  }
  /** Nelle condizioni numeriche confronta i valori vuoti come zero quando ignoreBlank è disattivato. */
  treatNullValueAsZero(value?: boolean): boolean | this {
    if (value === undefined) return this.treatNullAsZero_;
    this.treatNullAsZero_ = !!value;
    return this;
  }
  item1(value?: Condition): Condition | this {
    if (value === undefined) return this.one!;
    this.one = value;
    this.args.item1 = value;
    return this;
  }
  item2(value?: Condition): Condition | this {
    if (value === undefined) return this.two!;
    this.two = value;
    this.args.item2 = value;
    return this;
  }
  ranges(): Range[];
  ranges(value: Range[]): this;
  ranges(value?: Range[]): Range[] | this {
    if (value === undefined) return this.ranges_;
    this.ranges_ = value;
    this.args.ranges = value;
    this.one?.ranges(value);
    this.two?.ranges(value);
    return this;
  }
  /** Azzera operandi, intervalli e gran parte dei flag di confronto, mantenendo tipo di condizione, coordinate di base e flag null-as-zero. */
  reset(): void {
    this.args = {};
    this.cmp = undefined;
    this.one = undefined;
    this.two = undefined;
    this.ranges_ = [];
    this.ignoreBlank_ = false;
    this.ignoreCase_ = false;
    this.wildCards_ = true;
    this.precise_ = false;
  }
  toJSON(): JsonRecord {
    return conditionToJSON.call(this);
  }
  private readJSON(json: JsonRecord): void {
    readConditionJSON.call(this, json);
  }

  /** Expected value, evaluating a formula or a cell reference when necessary. */
  getExpected(
    evaluator: unknown,
    baseRow: number,
    baseColumn: number,
  ): unknown {
    return conditionExpected.call(this, evaluator, baseRow, baseColumn);
  }

  /** List of allowed values for list conditions. */
  getValidList(
    evaluator: unknown,
    baseRow: number,
    baseColumn: number,
  ): unknown[] {
    return conditionValidList.call(this, evaluator, baseRow, baseColumn);
  }

  /** Verifica il valore fornito alle coordinate di base con indici da zero; i predicati basati su formule usano invece il foglio di lavoro. */
  evaluate(
    evaluator: unknown,
    baseRow: number,
    baseColumn: number,
    actualObj: unknown,
  ): boolean {
    return evaluateCondition.call(
      this,
      evaluator,
      baseRow,
      baseColumn,
      actualObj,
    );
  }
}
