import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createPageSetupMenuSpecs = (): Record<string, Spec> => ({
  // TASK 135: margin/paper pickers are SolidSpreadTemplate rows in the official registry
  // (no execute/getState — the menu drives them), matching the measured key sets.
  marginSelector: {
    text: rc("marginSelector"),
    title: rc("marginSelector"),
    type: "SolidSpreadTemplate",
  },
  customMargins: { text: rc("customMargins"), title: rc("customMargins") },
  orientationPortrait: {
    text: rc("orientationPortrait"),
    title: rc("orientationPortrait"),
    iconClass: "ribbon-control-orientationportrait",
  },
  orientationLandscape: {
    text: rc("orientationLandscape"),
    title: rc("orientationLandscape"),
    iconClass: "ribbon-control-orientationlandscape",
  },
  paperKindSelector: {
    text: rc("paperKindSelector"),
    title: rc("paperKindSelector"),
    type: "SolidSpreadTemplate",
  },
  setPrintArea: {
    text: rc("setPrintArea"),
    title: rc("setPrintArea"),
    iconClass: "ribbon-button-print-area",
  },
  clearPrintArea: { text: rc("clearPrintArea"), title: rc("clearPrintArea") },
  insertPageBreak: {
    text: rc("insertPageBreak"),
    title: rc("insertPageBreak"),
    type: "button",
  },
  removePageBreak: {
    text: rc("removePageBreak"),
    title: rc("removePageBreak"),
    type: "button",
  },
  resetAllPageBreaks: {
    text: rc("resetAllPageBreaks"),
    title: rc("resetAllPageBreaks"),
    type: "button",
  },

  // TASK 135: the official has no marginNormal/marginWide/... or paperLetter/... commands —
  // the preset rows live inside the marginSelector/paperKindSelector templates.
});
