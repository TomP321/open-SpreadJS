import type { IRibbonPanel } from "../types.ts";
import { pivotAnalyzeGroups } from "./analyze-groups.ts";
import { pivotDesignGroups } from "./design-groups.ts";

/** The two contextual tabs (shown while the active cell is inside a pivot). */
export const pivotContextualTabs: IRibbonPanel[] = [
  {
    id: "pivotTableAnalyze",
    text: "PivotTable Analyze",
    buttonGroups: pivotAnalyzeGroups,
    contextual: true,
  },
  {
    id: "pivotTableDesign",
    text: "Design",
    buttonGroups: pivotDesignGroups,
    contextual: true,
  },
];
