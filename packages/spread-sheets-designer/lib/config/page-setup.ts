import type { ICommandGroup } from "../types.ts";
import { c, dir, dropdown } from "./builders.ts";

export const pageSetupGroup: ICommandGroup = {
  children: [
    dir("horizontal", [
      dropdown("margins", [
        c("marginSelector"),
        c("separator"),
        c("customMargins"),
      ]),
      dropdown("orientation", [
        c("orientationPortrait"),
        c("orientationLandscape"),
      ]),
      dropdown("paperSize", [c("paperKindSelector")]),
      dropdown("printArea", [c("setPrintArea"), c("clearPrintArea")]),
      dropdown("breaks", [
        c("insertPageBreak"),
        c("removePageBreak"),
        c("separator"),
        c("resetAllPageBreaks"),
      ]),
      c("printTitles"),
    ]),
  ],
};
