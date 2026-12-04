import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createPageSheetOptionsSpecs = (): Record<string, Spec> => ({
  pageLayoutGridlinesText: {
    maxWidth: 55.359375,
    text: rc("pageLayoutGridlinesText"),
    title: rc("pageLayoutGridlinesText"),
    type: "label",
  },
  pageLayoutViewGridlines: {
    text: rc("pageLayoutViewGridlinesText"),
    title: rc("pageLayoutViewGridlines"),
    type: "checkbox",
  },
  pageLayoutPrintGridlines: {
    text: rc("pageLayoutPrintGridlinesText"),
    title: rc("pageLayoutPrintGridlines"),
    type: "checkbox",
  },
  pageLayoutHeadingsText: {
    maxWidth: 58.703125,
    text: rc("pageLayoutHeadingsText"),
    title: rc("pageLayoutHeadingsText"),
    type: "label",
  },
  pageLayoutViewHeadings: {
    text: rc("pageLayoutViewHeadingsText"),
    title: rc("pageLayoutViewHeadings"),
    type: "checkbox",
  },
  pageLayoutPrintHeadings: {
    text: rc("pageLayoutPrintHeadingsText"),
    title: rc("pageLayoutPrintHeadings"),
    type: "checkbox",
  },
  printLineVisible: {
    text: rc("printLineVisible"),
    title: rc("printLineVisible"),
    type: "checkbox",
  },
  // TASK 135: the official models the gridline divider in Sheet Options as a command of
  // type `RibbonSeparator` guarded by a context expression, not as a config separator.
  pageLayoutGridLineSeparator: {
    type: "RibbonSeparator",
    height: 17,
    visibleContext: "!ReportSheetActive",
  },
});
