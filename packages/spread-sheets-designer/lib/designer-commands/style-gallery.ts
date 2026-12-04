import type { DesignerApi as Designer } from "../designer-api.ts";

export function executeStyleGallery(d: Designer, name: string): boolean {
  switch (name) {
    case "newCellStyle":
      d.showNewCellStyleDialog();
      return true;
    /* TASK 65: the Format Table / Cell Styles gallery footers. */
    case "newTableStyle":
      d.showNewTableStyleDialog();
      return true;
    case "clearTableStyle":
      d.clearTableStyleOfSelection();
      return true;
    case "manageCellState":
      d.showManageCellStatesDialog();
      return true;
    /* TASK 65 item 4: the conditional-formatting gallery footers and buttons —
     * every "More Rules..." opens the New Formatting Rule dialog with the rule
     * kind the gallery stands for, exactly like the trial's presets. */
    case "highlightCellsMoreRules":
      d.showNewFormattingRuleDialog("contain");
      return true;
    case "topBottomRulesMoreRules":
      d.showNewFormattingRuleDialog("topBottom");
      return true;
    case "moreDataBarRules":
      d.showNewFormattingRuleDialog("dataBar");
      return true;
    case "moreColorScaleRules":
      d.showNewFormattingRuleDialog("colorScale");
      return true;
    case "moreIconSetRules":
      d.showNewFormattingRuleDialog("iconSet");
      return true;
    case "conditionFormatNewRule":
      d.showNewFormattingRuleDialog("style");
      return true;
    case "conditionFormatManageRule":
      d.showConditionalRuleManager();
      return true;
    default:
      return false;
  }
}
