import type { IPivotArea } from './types.ts';
import { ConditionRuleBase } from '../features/cf-base.ts';
import { stableAreaKey } from './pivot-table-area-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotConditionalRulesMethods = {
  /**
   * Registers a conditional format rule for the given pivot areas (TASK 46, members of the
   * public d.ts contract; the trial enforces them from its pivot add-on). The rule's style is
   * applied to every layout cell that matches one of the areas while its condition passes.
   */
  addConditionalRule(
    pivotArea: IPivotArea[],
    conditionalRule: ConditionRuleBase,
  ): void {
    if (!Array.isArray(pivotArea) || !conditionalRule) return;
    this.conditionalRules.push({
      areas: pivotArea.map((area) => ({ ...area })),
      rule: conditionalRule,
    });
    this._apply();
  },
  /** Rules registered for areas equal to the given pivot area. */
  getConditionalRules(pivotArea: IPivotArea): ConditionRuleBase[] {
    const key = stableAreaKey(pivotArea);
    return this.conditionalRules
      .filter((entry) =>
        entry.areas.some((area) => stableAreaKey(area) === key),
      )
      .map((entry) => entry.rule);
  },
  removeConditionalRule(conditionalRule: ConditionRuleBase): void {
    const index = this.conditionalRules.findIndex(
      (entry) => entry.rule === conditionalRule,
    );
    if (index < 0) return;
    this.conditionalRules.splice(index, 1);
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotConditionalRulesApi {
  /**
   * Registers a conditional format rule for the given pivot areas (TASK 46, members of the
   * public d.ts contract; the trial enforces them from its pivot add-on). The rule's style is
   * applied to every layout cell that matches one of the areas while its condition passes.
   */
  addConditionalRule(
    pivotArea: IPivotArea[],
    conditionalRule: ConditionRuleBase,
  ): void;
  /** Rules registered for areas equal to the given pivot area. */
  getConditionalRules(pivotArea: IPivotArea): ConditionRuleBase[];
  removeConditionalRule(conditionalRule: ConditionRuleBase): void;
}
