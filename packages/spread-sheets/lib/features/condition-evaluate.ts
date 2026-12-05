import { ConditionType, DateCompare, Compare } from './condition-enums.ts';
import { isBlank, asText } from './condition-conversion.ts';
import { evaluateNumericCondition } from './condition-evaluate-number.ts';
import {
  evaluateTextCondition,
  evaluateFormulaCondition,
} from './condition-evaluate-text.ts';
import { dateCompare } from './condition-date.ts';
import {
  evaluateDateExCondition,
  evaluateTimeCondition,
} from './condition-evaluate-date.ts';
import { compareNumbers } from './condition-comparison.ts';
import { type Worksheet } from '../worksheet.ts';
import { resolveColor } from '../colors.ts';
import {
  evaluateAverageCondition,
  evaluateTopCondition,
} from './condition-evaluate-statistics.ts';
import type { Condition } from './conditions.ts';
import { conditionState } from './condition-state.ts';

export function evaluateCondition(
  this: Condition,
  evaluator: unknown,
  baseRow: number,
  baseColumn: number,
  actualObj: unknown,
): boolean {
  const state = conditionState(this);
  if (state.ignoreBlank_ && isBlank(actualObj)) return true;
  const actual = actualObj;
  switch (state.conType) {
    case ConditionType.relationCondition:
      return (
        (state.one?.evaluate(evaluator, baseRow, baseColumn, actual) ??
          false) &&
        (state.two?.evaluate(evaluator, baseRow, baseColumn, actual) ?? false)
      );
    case ConditionType.numberCondition:
    case ConditionType.cellValueCondition: {
      return evaluateNumericCondition.call(
        this,
        evaluator,
        baseRow,
        baseColumn,
        actual,
      );
    }
    case ConditionType.textCondition: {
      return evaluateTextCondition.call(
        this,
        evaluator,
        baseRow,
        baseColumn,
        actual,
      );
    }
    case ConditionType.formulaCondition: {
      return evaluateFormulaCondition.call(
        this,
        evaluator,
        baseRow,
        baseColumn,
      );
    }
    case ConditionType.dateCondition: {
      const expected = this.getExpected(evaluator, baseRow, baseColumn);
      return dateCompare(
        actual,
        expected,
        state.cmp ?? DateCompare.equalsTo,
        state.precise_,
      );
    }
    case ConditionType.dateExCondition: {
      return evaluateDateExCondition.call(this, actual);
    }
    case 13: {
      return evaluateTimeCondition.call(
        this,
        evaluator,
        baseRow,
        baseColumn,
        actual,
      );
    }
    case ConditionType.textLengthCondition: {
      const expected = Number(this.getExpected(evaluator, baseRow, baseColumn));
      const length = asText(actual).length;
      return compareNumbers(length, expected, state.cmp ?? Compare.equalsTo);
    }
    case ConditionType.areaCondition: {
      const values = this.getValidList(evaluator, baseRow, baseColumn);
      const text = asText(actual);
      return values.some((value) => asText(value) === text);
    }
    case ConditionType.colorCondition: {
      // The public evaluator is unknown; keep structural optional dispatch to the style hook.
      const style = (evaluator as Worksheet)?.getActualStyle?.(
        baseRow,
        baseColumn,
      );
      const color = style?.[state.cmp === 1 ? 'foreColor' : 'backColor'];
      return (
        typeof color === 'string' &&
        resolveColor(color) === resolveColor(String(state.args.expected))
      );
    }
    case ConditionType.averageCondition: {
      return evaluateAverageCondition.call(this, evaluator, actual);
    }
    case ConditionType.top10Condition: {
      return evaluateTopCondition.call(this, evaluator, actual);
    }
    default:
      return false;
  }
}
