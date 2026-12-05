/**
 * TASK 116: the trial's big buttons that are real SPLIT buttons (the icon half runs a
 * command, only the label/caret half opens the menu). Measured on the running trial by
 * dumping the class list of every `gc-designer-ribbon-list` on all eight tabs plus the
 * chart-design contextual tab: only these carry `gc-designer-ribbon-list-split`; every
 * other large dropdown (`sparklineGallery`, `addChartElement`, `quickLayout`,
 * `changeColors`, `chartStyle`, `insertPicture`, `insertShape`, `insertFormControlShape`,
 * `margins`, `orientation`, `paperSize`, `printArea`, `breaks`, the formula-category
 * buttons, `calculationOptionsPanel`, `whatIfAnalysis`, `viewportFreezePanes`, …) is a
 * plain `gc-designer-ribbon-list-large`, where a click ANYWHERE on the control opens the
 * menu.
 */
const TRIAL_LARGE_SPLIT_COMMANDS = new Set([
  "pasteAll",
  "insertTable",
  "insertPivotTable",
  "editingAutoSum",
  "formulaAutoSum",
  "dataValidation",
  "templateDesignMode",
  "focusCell",
  "bringShapeForwardGroup",
  "sendShapeBackwardGroup",
]);

export function isTrialLargeSplit(name: string): boolean {
  return TRIAL_LARGE_SPLIT_COMMANDS.has(name);
}

