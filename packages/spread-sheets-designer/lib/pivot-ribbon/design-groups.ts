import type { IButtonGroup } from "../types.ts";
import { g, dropdown } from "./builders.ts";

/* Design tab (trial nesting: paired dropdown columns separated in the middle). */
export const pivotDesignGroups: IButtonGroup[] = [
  g("Layout", "ribbon-thumbnail-pivot-table-layout", {
    children: [
      {
        children: [
          dropdown("pivotTableSubtotals", [
            "pivotTableSubtotalsNotShow",
            "pivotTableSubtotalsAtBottom",
            "pivotTableSubtotalsAtTop",
          ]),
          dropdown("pivotTableGrandTotals", [
            "pivotTableGrandTotalsOffRowColumn",
            "pivotTableGrandTotalsOnRowColumn",
            "pivotTableGrandTotalsOnRowOnly",
            "pivotTableGrandTotalsOnColumnOnly",
          ]),
        ],
      },
      { type: "separator" },
      {
        children: [
          dropdown("pivotTableReportLayout", [
            "pivotTableReportLayoutShowInCompact",
            "pivotTableReportLayoutShowInOutline",
            "pivotTableReportLayoutShowInTabular",
            { type: "separator" },
            "pivotTableReportLayoutRepeatAllItemLabels",
            "pivotTableReportLayoutNotRepeatAllItemLabels",
          ]),
          dropdown("pivotTableBlankRows", [
            "pivotTableInsertBlankRows",
            "pivotTableRemoveBlankRows",
          ]),
        ],
      },
    ],
  }),
  g("PivotTable Style Options", "ribbon-thumbnail-pivot-table-options", {
    children: [
      {
        direction: "vertical",
        commands: ["pivotTableRowHeaders", "pivotTableColumnHeaders"],
      },
      {
        direction: "vertical",
        commands: ["pivotTableBandedRows", "pivotTableBandedColumns"],
      },
    ],
  }),
  g("PivotTable Styles", "ribbon-thumbnail-pivot-table-styles", {
    children: [
      dropdown(
        "pivotTableStyle",
        [
          "pivotTableStyleListContent",
          { type: "separator" },
          "newPivotTableStyle",
          "clearPivotTableStyle",
        ],
        { dropdownMaxWidth: 510 },
      ),
    ],
  }),
];
