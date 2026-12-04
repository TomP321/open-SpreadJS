import { analyzeFieldGroups } from "./analyze-field-groups.ts";
import { analyzeActionGroups } from "./analyze-action-groups.ts";
import type { IButtonGroup } from "../types.ts";

/* PivotTable Analyze tab: the trial's groups, order and nesting. */
export const pivotAnalyzeGroups: IButtonGroup[] = [
  ...analyzeFieldGroups,
  ...analyzeActionGroups,
];
