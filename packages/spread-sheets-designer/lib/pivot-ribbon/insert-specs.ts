import type { Spec } from "./builders.ts";
import { rc } from "./builders.ts";

export const insertSpecs: Record<string, Spec> = {
  /* Insert tab ------------------------------------------------------------ */
  insertPivotTable: {
    text: rc("insertPivotTableText"),
    title: rc("insertPivotTableText"),
    // TASK 135 battery (insertPivotTable.type): the official command registry carries no
    // `type` here — the dropdown rendering is driven by the config `dropdown(...)` node.
    iconClass: "ribbon-button-insert-pivot-table",
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  insertPivotTableFromDataTable: {
    text: rc("insertPivotTableFromDataTableText"),
    title: rc("insertPivotTableFromDataTable"),
    type: "RibbonSplitListItem",
    dropdownArrow: true,
    iconClass: "ribbon-button-pivot-table-from-data-table",
  },
};
