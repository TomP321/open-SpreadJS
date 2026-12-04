/* Ribbon group and control rendering: the classic/toolbar panels walk the
 * config tree (ConfigNode) and render each command with the control variant
 * the trial uses (button, big button, checkbox, combo, color picker, spinner,
 * dropdown split button, theme launchers). */
export { ColorPickerControl } from "./color-controls/ColorPickerControl.tsx";
export { ComboBoxControl } from "./combo-controls/ComboBoxControl.tsx";
export { SpinnerControl } from "./combo-controls/SpinnerControl.tsx";
export { FontSizeControl } from "./combo-controls/FontSizeControl.tsx";
export { ShapeStyleTileControl } from "./direct-controls/ShapeStyleTileControl.tsx";

/** Inside a collapsed-group flyout the trial renders small dropdown rows with their text
 *  (e.g. "Sum" / "Fill" / "Clear" in the Editing popup); on the ribbon strip they are icon-only. */
export { GroupFlyoutContext } from "./dropdown-controls/group-flyout-context.ts";
export { DropdownControl } from "./dropdown-controls/DropdownControl.tsx";
export { isTrialLargeSplit } from "./dropdown-controls/large-split-commands.ts";
export { groupItems, nodeKey } from "./shell/group-model.ts";
export { ClassicPanel } from "./shell/ClassicPanel.tsx";
export { ClassicGroup } from "./shell/ClassicGroup.tsx";
export { collapsedGroupMetrics } from "./shell/collapsed-group-metrics.ts";
export { CollapsedGroup } from "./shell/CollapsedGroup.tsx";
export { ConfigNode } from "./shell/ConfigNode.tsx";
export { CommandControl } from "./shell/CommandControl.tsx";
export { ToolbarPanel } from "./shell/ToolbarPanel.tsx";
export { ToolbarGroup } from "./shell/ToolbarGroup.tsx";
