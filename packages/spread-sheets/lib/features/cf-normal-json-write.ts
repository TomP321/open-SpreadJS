import type { NormalConditionRule } from './cf-normal-rule.ts';
import { type JsonRecord } from '../serialization.ts';
import { normalConditionRuleState } from './cf-normal-state.ts';
import { RuleType, rangesToJSON } from './cf-base.ts';
import { cellExpr } from './cf-cell-expression.ts';

export function writeNormalRuleJSON(
  this: NormalConditionRule,
  result: JsonRecord,
): JsonRecord {
  const state = normalConditionRuleState(this);
  // TASK 134 battery 5 (`*.json` keys) + probe `stopIfTrue` trial order: after `style` come the
  // rule-specific keys, then `priority`/`stopIfTrue`, then `ranges` (`isPercent` last).
  const type = state.ruleTypeValue;
  switch (type) {
    case RuleType.cellValueRule: {
      const operator = this.operatorValue;
      if (operator !== undefined) result.operator = operator; // the trial omits it only when no operator was given
      // TASK 146 probe (.probe/t146/probe-cf-new.mjs, official New Formatting Rule OK): a
      // between/notBetween cell-value rule carries `value1`/`value2` and NO `formula` key — the
      // formula mirror lives only on single-operand rules (TASK 134 batt5 `cellStr.json`).
      if (
        this.value1Specified &&
        typeof this.value1Value !== 'number' &&
        operator !== 6 &&
        operator !== 7
      )
        result.formula = String(cellExpr(this.value1Value)).slice(1);
      state.writePriorityStop(result);
      result.ranges = rangesToJSON(state.rangesValue);
      // TASK 149b (official probes on BOTH paths): the public API keeps the empty operand in its
      // quoted expression form (`addCellValueRule(gt, "", …)` → `value1:"=\"\"", formula:"\"\""`),
      // while the Designer's rule dialog commits an empty Value as the BARE empty string with no
      // `formula` mirror (`value1:""`). The dialog marks its rule with `dialogEmptyOperand` (the
      // flag the official dialog's construction path carries) so both values come out right.
      const emptyCommitted =
        this.dialogEmptyOperand &&
        (this.value1Value === '' ||
          this.value1Value === undefined ||
          this.value1Value === null);
      if (emptyCommitted) delete result.formula;
      if (this.value1Specified)
        result.value1 = emptyCommitted ? '' : cellExpr(this.value1Value);
      // TASK 146 probe (official dialog OK): the dialog commits an empty second bound as the bare
      // string `""` (JSON `"value2":""`); the API quotes it (TASK 149b probe: `value2:"=\"\""`).
      if (this.value2Specified && (operator === 6 || operator === 7))
        result.value2 =
          this.dialogEmptyOperand && this.value2Value === ''
            ? ''
            : cellExpr(this.value2Value);
      break;
    }
    case RuleType.specificTextRule: {
      result.operator = this.operatorValue;
      result.text = this.textValue;
      state.writePriorityStop(result);
      result.ranges = rangesToJSON(state.rangesValue);
      break;
    }
    case RuleType.formulaRule: {
      result.formula = this.formulaValue;
      state.writePriorityStop(result);
      result.ranges = rangesToJSON(state.rangesValue);
      // Battery 5 `formula1.json`: the trial writes `formula`, then `ranges`, then `value1`.
      result.value1 = '=' + this.formulaValue;
      break;
    }
    case RuleType.dateOccurringRule:
    case RuleType.top10Rule:
    case RuleType.averageRule: {
      result.type = this.typeValue;
      if (type === RuleType.top10Rule) {
        result.rank = this.rankValue;
        state.writePriorityStop(result);
        result.ranges = rangesToJSON(state.rangesValue);
        // Battery 5b `top10pct.json`: `isPercent` sits after `ranges`, and only when it is true.
        if (this.percentValue) result.isPercent = true;
        else if (this.percentSpecified) result.isPercent = false;
      } else {
        state.writePriorityStop(result);
        result.ranges = rangesToJSON(state.rangesValue);
      }
      break;
    }
    default:
      state.writePriorityStop(result);
      result.ranges = rangesToJSON(state.rangesValue);
  }
  return result;
}
