import type { Spec } from "./spec.ts";
import { r } from "./resources.ts";

export const createClipboardToolsSpecs = (): Record<string, Spec> => ({
  cut: { title: r("cut"), iconClass: "ribbon-button-cut" },
  copy: { title: r("copy"), iconClass: "ribbon-button-copy" },
  formatPainter: {
    title: r("formatPainter"),
    iconClass: "ribbon-button-formatPainter",
    type: "dbclickCheckbox",
  },
});
