/* Command state of the Designer: reads the active sheet/style/printInfo back
 * into the `CommandState` the ribbon controls render (checked/value/color/
 * text/enabled/visible), plus the format-category and margin/paper helpers
 * shared with the Format Cells dialog opener. */
export { currentMarginPreset } from "./designer-state/paper-and-margins.ts";
export { currentPaperName } from "./designer-state/paper-and-margins.ts";
export { categoryForFormat } from "./designer-state/format-category.ts";
export { paddingFields } from "./designer-state/padding-fields.ts";
export { computeCommandState } from "./designer-state/compute-state.ts";
export { searchDesignerCommands } from "./designer-state/search-commands.ts";
export { getDesignerSelectionInfo } from "./designer-state/selection-info.ts";
export { commitDesignerReference } from "./designer-state/commit-reference.ts";
export { absoluteNameReference } from "./designer-state/absolute-reference.ts";
