import type { Spec } from "./spec.ts";
import { rc, rcT } from "./resources.ts";

export const createViewFocusCellSpecs = (): Record<string, Spec> => ({
  focusCell: {
    text: rc("focusCellText"),
    title: rcT("focusCellTip"),
    type: "RibbonList",
    iconClass: "ribbon-button-focuscell",
    bigButton: true,
    dropdownMaxWidth: 190,
  },
  // Trial row shows a checkbox-style toggle glyph (ribbon-button-focuscell-unchecked in the trial DOM).
  focusCellMenuItem: {
    text: rc("focusCellMenuItem"),
    title: rc("focusCellMenuItem"),
    iconClass: "ribbon-button-focuscell",
  },
  // TASK 135: official registry shape — the ribbon button is a plain dropdown container
  // (no type/execute); the palette itself is the `focusCellColorPicker` child command.
  focusCellColor: {
    text: rc("focusCellColor"),
    tip: rc("focusCellColorTip"),
    iconClass: "ribbon-button-focuscellcolor",
  },
  focusCellColorPicker: {
    text: rc("focusCellColor"),
    tip: rc("focusCellColorTip"),
    type: "colorPicker",
    iconClass: "ribbon-button-focuscellcolor",
    direction: "horizontal",
    showNoColor: false,
    showMoreColor: true,
    renderPaletteOnly: true,
  },
  focusCellShowAutoHighlight: {
    text: rc("focusCellShowAutoHighlight"),
    title: rc("focusCellShowAutoHighlight"),
  },
});
