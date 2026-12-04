import type { IButtonGroup } from "../types.ts";
import { c, dir, dropdown, group, g } from "./builders.ts";
import { chartPreviews } from "./chart-previews.ts";

export const insertGroups: IButtonGroup[] = [
  g(
    "Tables",
    "ribbon-thumbnail-table",
    {
      children: [
        dropdown("insertTable", [c("insertTableFromDataTable")]),
        dropdown("insertPivotTable", [c("insertPivotTableFromDataTable")]),
      ],
    },
    { visibleWhen: "!ReportSheetActive" },
  ),
  g("Charts", "ribbon-thumbnail-chart", {
    direction: "horizontal",
    children: [
      c("insertChart"),
      dir("vertical", [
        dir("horizontal", chartPreviews.slice(0, 3)),
        dir("horizontal", chartPreviews.slice(3, 6)),
        dir("horizontal", chartPreviews.slice(6)),
      ]),
      c("insertBarCode"),
      dropdown("sparklineGallery", [
        group("lineSparklineGroup", [
          c("sparklinesLineSparkline"),
          c("sparklinesAreaSparkline"),
        ]),
        group("barSparklineGroup", [
          c("sparklinesColumnSparkline"),
          c("sparklinesWinLossSparkline"),
          c("sparklinesStackedSparkline"),
          c("sparklinesCascadeSparkline"),
          c("sparklinesParetoSparkline"),
          c("sparklinesHBarSparkline"),
          c("sparklinesVBarSparkline"),
          c("sparklinesHistogramSparkline"),
        ]),
        group("pieSparklineGroup", [c("sparklinesPieSparkline")]),
        group("scatterSparklineGroup", [
          c("sparklinesScatterSparkline"),
          c("sparklinesSpreadsSparkline"),
        ]),
        group("calendarSparklineGroup", [
          c("sparklinesMonthSparkline"),
          c("sparklinesYearSparkline"),
        ]),
        group("otherSparklineGroup", [
          c("sparklinesBoxPlotSparkline"),
          c("sparklinesBulletSparkline"),
          c("sparklinesVarianceSparkline"),
          c("sparklinesRangeBlockSparkline"),
          c("sparklinesGaugeKPISparkline"),
          c("sparklineImageSparkline"),
          c("sparklinesLollipopVarianceSparkline"),
          c("sparklinesProgressSparkline"),
        ]),
      ]),
    ],
  }),
  g("Illustrations", "ribbon-thumbnail-illustration", {
    children: [
      dropdown("insertPicture", [c("placeInCells"), c("placeOverCells")]),
      // TASK 135: official shape — shape/form-control pickers are single big commands that
      // open the gallery menu (no per-shape command names in the ribbon).
      c("insertShape"),
      c("insertCameraShape"),
      c("insertFormControlShape"),
    ],
  }),
  g(
    "Links",
    "ribbon-thumbnail-hyperlink",
    { commands: [c("insertHyperLink")] },
    { visibleWhen: "!ReportSheetActive" },
  ),
  g("Controls", "ribbon-thumbnail-insertTextBox", {
    commands: [c("insertCheckbox"), c("InsertTextBox")],
  }),
];
