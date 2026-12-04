import type { IButtonGroup } from "../types.ts";
import { c, dir, dropdown, g } from "./builders.ts";

export const dataGroups: IButtonGroup[] = [
  g(
    "Data Binding",
    "ribbon-thumbnail-data-sources",
    {
      children: [
        dropdown("templateDesignMode", [
          c("loadSchema"),
          c("saveSchema"),
          c("clearBindingPath"),
          c("autoGenerateLabel"),
          c("bindDataManager"),
        ]),
      ],
    },
    { visibleWhen: "!activeSpreadIsDesignSpread" },
  ),
  g(
    "Queries & Connections",
    "ribbon-thumbnail-queriedAndConnections",
    { commands: [c("editLinks")] },
    { visibleWhen: "!ReportSheetActive && !activeSpreadIsDesignSpread" },
  ),
  g(
    "Sort & Filter",
    "ribbon-thumbnail-sortAndFilter",
    {
      children: [
        dir("horizontal", [
          dir("vertical", [c("sortAZData"), c("sortZAData")]),
          c("customSortData"),
          c("setFilterData"),
          dir("vertical", [c("clearFilterData"), c("reapplyFilterData")]),
        ]),
      ],
    },
    { visibleWhen: "!ReportSheetActive && !activeSpreadIsDesignSpread" },
  ),
  g("Data Tools", "ribbon-thumbnail-datatools", {
    children: [
      dir("horizontal", [
        c("textToColumn"),
        dropdown("dataValidation", [
          c("dropdownDataValidation"),
          c("circleInvalidDataCommand"),
          c("clearInvalidCircles"),
        ]),
        // TASK 135: the official keeps a second Data Validation launcher in the same group,
        // visible only while a report sheet is being designed (visibleContext on the command).
        { commands: [c("dataValidationInReportSheet")] },
        c("removeDuplicates"),
      ]),
    ],
  }),
  g(
    "Outline",
    "ribbon-thumbnail-outline",
    {
      children: [
        dir("horizontal", [
          dir("vertical", [
            dropdown("group", [c("innerGroup"), c("autoOutline")]),
            dropdown("ungroup", [c("innerUngroup"), c("clearOutline")]),
            c("subtotal"),
          ]),
          dir("vertical", [c("showDetail"), c("hideDetail")]),
        ]),
      ],
    },
    {
      visibleWhen: "!ReportSheetActive && !activeSpreadIsDesignSpread",
      indicator: "indicatorOutline",
    },
  ),
  g(
    "Forecast",
    "ribbon-thumbnail-forecast",
    {
      children: [
        dropdown("whatIfAnalysis", [
          c("showScenarioPanel"),
          c("goalSeek"),
          c("dataTable"),
        ]),
      ],
    },
    {
      visibleWhen:
        "!ReportSheetActive && !TableSheetActive && !DataManagerActive && !IsInTableSheetDesignMode && !GanttSheetActive && !activeSpreadIsDesignSpread",
    },
  ),
];
