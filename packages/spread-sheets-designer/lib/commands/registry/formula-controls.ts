import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createFormulaControlsSpecs = (): Record<string, Spec> => ({
  nameManager: {
    text: rc("nameManager"),
    title: rc("nameManager"),
    iconClass: "ribbon-button-namemanager",
    bigButton: true,
    maxWidth: 70,
  },
  showFormulas: {
    text: rc("showFormulas"),
    title: rc("showFormulas"),
    type: "checkbox",
    iconClass: "ribbon-show-formulas",
  },
  showFormulaEditorPanel: {
    text: rc("showFormulaEditorPanel"),
    title: rc("showFormulaEditorPanel"),
    type: "checkbox",
    iconClass: "gc-formula-editor-panel-ribbon-show",
  },
  calculationOptionsPanel: {
    text: rc("calculationOptionsPanel"),
    title: rc("calculationOptionsPanel"),
    iconClass: "ribbon-button-calculationoptions",
    bigButton: true,
    dropdownMaxWidth: 230,
  },
  calculationOptionAutomatic: {
    text: rc("calculationOptionAutomaticText"),
    title: rc("calculationOptionAutomatic"),
  },
  calculationOptionPartial: {
    text: rc("calculationOptionPartialText"),
    title: rc("calculationOptionPartial"),
  },
  calculationOptionManual: {
    text: rc("calculationOptionManualText"),
    title: rc("calculationOptionManual"),
  },
  calculateNow: {
    maxWidth: 115.38,
    text: rc("calculateNowText"),
    title: rc("calculateNow"),
    iconClass: "ribbon-button-calculateNow",
  },
  calculateSheet: {
    maxWidth: 122.73,
    text: rc("calculateSheetText"),
    title: rc("calculateSheet"),
    iconClass: "ribbon-button-calculateSheet",
  },
});
