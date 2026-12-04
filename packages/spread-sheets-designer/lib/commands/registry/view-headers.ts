import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createViewHeadersSpecs = (): Record<string, Spec> => ({
  showHideRowHeader: {
    maxWidth: 98.7,
    text: rc("showHideRowHeaderText"),
    title: rc("showHideRowHeader"),
    type: "checkbox",
  },
  showHideColumnHeader: {
    text: rc("showHideColumnHeaderText"),
    title: rc("showHideColumnHeader"),
    type: "checkbox",
  },
  showHideVGridLine: {
    maxWidth: 122.05,
    text: rc("showHideVGridLineText"),
    title: rc("showHideVGridLine"),
    type: "checkbox",
  },
  showHideHGridLine: {
    text: rc("showHideHGridLineText"),
    title: rc("showHideHGridLine"),
    type: "checkbox",
  },
  showHideTabStrip: {
    text: rc("showHideTabStripText"),
    title: rc("showHideTabStrip"),
    type: "checkbox",
  },
  showHideNewTab: {
    maxWidth: 78.48,
    text: rc("showHideNewTabText"),
    title: rc("showHideNewTab"),
    type: "checkbox",
  },
});
