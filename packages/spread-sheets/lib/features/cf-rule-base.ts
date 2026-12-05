import { Style, Range } from '../primitives.ts';
import { Condition } from './conditions.ts';
import { RuleType } from './cf-enums.ts';
import { shiftRangeOnAxis } from './cf-range-shift.ts';
import { type JsonRecord, styleToJSON } from '../serialization.ts';
import { rangesFromJSON, styleOrUndefined } from './cf-range-json.ts';

/**
 * Stato base e valutazione delle condizioni condivisi dalle regole di formattazione condizionale.
 * Le classi concrete aggiungono operandi o impostazioni visive; registrale nella raccolta del foglio.
 */
export class ConditionRuleBase {
  protected ruleTypeValue: number;
  protected styleValue?: Style;
  protected rangesValue: Range[];
  protected priorityValue?: number;
  protected stopValue = false;
  protected conditionValue?: Condition;
  protected priorityExplicit = false;
  constructor(ruleType: number, style?: Style, ranges?: Range[]) {
    this.ruleTypeValue = Number(ruleType);
    this.styleValue = style;
    this.rangesValue = ranges
      ? ranges.map(
          (range) =>
            new Range(range.row, range.col, range.rowCount, range.colCount),
        )
      : [];
  }
  ruleType(value?: number): number | this {
    if (value === undefined) return this.ruleTypeValue;
    this.ruleTypeValue = value;
    return this;
  }
  style(value?: Style): Style | undefined | this {
    if (value === undefined) return this.styleValue;
    this.styleValue = value;
    return this;
  }
  /** Restituisce l’array degli intervalli memorizzati o lo sostituisce con copie di rettangoli con indici a partire da 0. */
  ranges(): Range[];
  ranges(value: Range[]): this;
  ranges(value?: Range[]): Range[] | this {
    if (value === undefined) return this.rangesValue;
    this.rangesValue = value.map(
      (range) =>
        new Range(range.row, range.col, range.rowCount, range.colCount),
    );
    return this;
  }
  /** Chiave di ordinamento (i valori minori vengono eseguiti prima); assegnarla esplicitamente contrassegna la priorità come impostata. */
  priority(value?: number): number | this {
    if (value === undefined) return this.priorityValue ?? 1;
    this.priorityValue = Number(value);
    this.priorityExplicit = true;
    return this;
  }
  _setPriority(value: number): void {
    this.priorityValue = value;
  }
  /** @internal Forget the explicit-priority mark when a rule is (re)inserted. */
  _resetPriorityExplicit(): void {
    this.priorityExplicit = false;
  }
  _priority(): number {
    return this.priorityValue ?? 1;
  }
  /** @remarks Parziale: la raccolta attualmente si ferma a una regola con questo flag anche se la condizione non è soddisfatta. */
  stopIfTrue(value?: boolean): boolean | this {
    if (value === undefined) return this.stopValue;
    this.stopValue = !!value;
    return this;
  }
  condition(value?: Condition): Condition | undefined | this {
    if (value === undefined) return this.conditionValue;
    this.conditionValue = value;
    return this;
  }
  /** Restituisce la condizione associata, o una nuova condizione di relazione vuota se non ce n’è una. */
  createCondition(): Condition {
    return this.conditionValue ?? new Condition(0, {});
  }
  /** Verifica le coordinate con indici a partire da 0; un intervallo con row -1 attualmente include tutte le celle. */
  contains(row: number, column: number): boolean {
    return this.rangesValue.some(
      (range) =>
        range.row === -1 ||
        (row >= range.row &&
          row < range.row + range.rowCount &&
          column >= range.col &&
          column < range.col + range.colCount),
    );
  }
  /** Verifica la sovrapposizione con un rettangolo con indici a partire da 0 e il numero di righe e colonne specificato. */
  intersects(
    row: number,
    column: number,
    rowCount: number,
    columnCount: number,
  ): boolean {
    return this.rangesValue.some((range) =>
      range.intersect(row, column, rowCount, columnCount),
    );
  }
  isScaleRule(): boolean {
    return (
      this.ruleTypeValue === RuleType.twoScaleRule ||
      this.ruleTypeValue === RuleType.threeScaleRule ||
      this.ruleTypeValue === RuleType.dataBarRule ||
      this.ruleTypeValue === RuleType.iconSetRule
    );
  }
  getExpected(): Style | undefined {
    return this.styleValue;
  }
  /** Restituisce lo stile associato (o uno Style vuoto) se la condizione è soddisfatta, altrimenti null. */
  evaluate(
    evaluator: unknown,
    baseRow: number,
    baseColumn: number,
    actual: unknown,
  ): Style | null {
    if (!this.conditionValue) return null;
    return this.conditionValue.evaluate(evaluator, baseRow, baseColumn, actual)
      ? (this.styleValue ?? new Style())
      : null;
  }
  /** Azzera condizione, flag di arresto e priorità esplicita senza rimuovere stile o intervalli. */
  reset(): void {
    this.conditionValue = undefined;
    this.stopValue = false;
    this.priorityValue = undefined;
    this.priorityExplicit = false;
  }
  _shiftRanges(
    axis: 'row' | 'col',
    index: number,
    amount: number,
    remove: boolean,
  ): void {
    this.rangesValue = this.rangesValue
      .map((range) => shiftRangeOnAxis(range, axis, index, amount, remove))
      .filter((range): range is Range => range !== null);
  }
  /** @remarks Parziale: la serializzazione base contiene solo il tipo di regola e lo stile; le sottoclassi scrivono i campi aggiuntivi. */
  toJSON(): JsonRecord {
    // TASK 134 (battery 5 `*.json`): the trial writes `ruleType`, then `style`. `priority`
    // and `stopIfTrue` come AFTER the rule-specific keys, right before `ranges` (probe
    // `stopIfTrue`: `{ruleType,style,type,rank,priority,stopIfTrue,ranges}`), so each concrete
    // rule class places them with `writePriorityStop` in its own `toJSON`.
    const result: JsonRecord = { ruleType: this.ruleTypeValue };
    if (this.styleValue) result.style = styleToJSON(this.styleValue);
    return result;
  }
  /** Writes `priority` (only when it left its implicit 1) and `stopIfTrue` in trial order. */
  protected writePriorityStop(result: JsonRecord): void {
    if (this.priorityValue !== undefined && this.priorityValue !== 1)
      result.priority = this._priority();
    if (this.stopValue) result.stopIfTrue = true;
  }
  readJSON(json: JsonRecord): void {
    if (json.priority !== undefined) {
      this.priorityValue = Number(json.priority);
      this.priorityExplicit = true;
    }
    if (json.stopIfTrue !== undefined) this.stopValue = !!json.stopIfTrue;
    if (json.ranges !== undefined)
      this.rangesValue = rangesFromJSON(json.ranges);
    if (json.style !== undefined)
      this.styleValue = styleOrUndefined(json.style);
  }
}
