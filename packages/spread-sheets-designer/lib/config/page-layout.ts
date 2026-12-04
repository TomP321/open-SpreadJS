import type { IButtonGroup } from "../types.ts";
import { c, dir, g } from "./builders.ts";
import { pageSetupGroup } from "./page-setup.ts";

export const pageLayoutGroups: IButtonGroup[] = [
  g("Themes", "ribbon-thumbnail-themes", {
    children: [
      c("ThemeSetting"),
      dir("vertical", [c("ThemeColors"), c("ThemeFonts")]),
    ],
  }),
  g("Page Setup", "ribbon-thumbnail-page-setup", pageSetupGroup, {
    indicator: "indicatorPage",
    class: "rb-page-setup",
  }),
  g("Background", "ribbon-thumbnail-page-setup", {
    children: [
      c("worksheetBackground"),
      c("deleteWorksheetBackground"),
      dir("vertical", [
        c("worksheetBackgroundRepeat"),
        c("worksheetBackgroundOverContent"),
      ]),
    ],
  }),
  g(
    "Scale to Fit",
    "ribbon-thumbnail-scale-to-fit",
    {
      children: [
        dir("horizontal", [
          dir("vertical", [
            c("scaleToFitWidthText"),
            c("scaleToFitHeightText"),
            c("scaleToFitScaleText"),
          ]),
          dir("vertical", [
            c("fitPageWidth"),
            c("fitPageTall"),
            c("fitPageScale"),
          ]),
        ]),
      ],
    },
    { indicator: "indicatorPage", visibleWhen: "!ReportSheetActive" },
  ),
  g(
    "Sheet Options",
    "ribbon-thumbnail-sheet-option",
    {
      children: [
        {
          direction: "horizontal",
          children: [
            {
              direction: "vertical",
              visibleWhen: "!ReportSheetActive",
              commands: [
                c("pageLayoutGridlinesText"),
                c("pageLayoutViewGridlines"),
                c("pageLayoutPrintGridlines"),
              ],
            },
            { commands: [c("pageLayoutGridLineSeparator")] },
            {
              direction: "vertical",
              visibleWhen: "!ReportSheetActive",
              commands: [
                c("pageLayoutHeadingsText"),
                c("pageLayoutViewHeadings"),
                c("pageLayoutPrintHeadings"),
              ],
            },
            { commands: [c("pageLayoutGridLineSeparator")] },
            {
              className: "gc-designer-print-line-visible",
              commands: [c("printLineVisible")],
            },
          ],
        },
      ],
    },
    { indicator: "indicatorSheet", class: "rb-sheet-options" },
  ),
];
