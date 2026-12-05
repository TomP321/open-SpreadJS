import { ConditionRuleBase, RuleType } from './cf-base.ts';
import { type JsonRecord } from '../serialization.ts';

/**
 * Regola che contiene un codice di stato di riga o colonna.
 * @remarks Parziale: la valutazione dello stile in base allo stato non è implementata nella
 * raccolta di formattazione condizionale e il caricamento JSON ripristina una regola base.
 */
export class StateRule extends ConditionRuleBase {
  stateValue?: number;
  /** Legge o assegna il codice di stato; il getter restituisce undefined prima dell’assegnazione. */
  state(value?: number): number | this {
    // Unset state remains undefined at runtime despite the published number signature.
    if (value === undefined) return this.stateValue as number;
    this.stateValue = value;
    return this;
  }
  isRow(): boolean {
    return this.ruleTypeValue === RuleType.rowStateRule;
  }
  /** Scrive il codice di stato insieme ai metadati base, ma non include gli intervalli della regola. */
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    if (this.stateValue !== undefined) result.state = this.stateValue;
    return result;
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    if (json.state !== undefined) this.stateValue = Number(json.state);
  }
}
