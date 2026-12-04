/* Ribbon group and control rendering: the classic/toolbar panels walk the
 * config tree (ConfigNode) and render each command with the control variant
 * the trial uses (button, big button, checkbox, combo, color picker, spinner,
 * dropdown split button, theme launchers). */
import type { FC } from "react";
import { useDesigner } from "../store.ts";
import type {
  IButtonGroup,
  ICommandGroup,
  IRibbonPanel,
} from "../types.ts";
import { ribbonCollapseThresholds } from "../config.ts";
import {
  commandOf,
  commandText,
  commandTitle,
  isBig,
  resource,
  useRibbonWidth,
} from "../app-helpers.ts";
import { ribbonGroupLabelResources } from "./label-resources.ts";
import { Button, Tooltip, Typography, theme } from "antd";
import { DropdownControl } from "./dropdown-controls/DropdownControl.tsx";
import { CollapsedGroupTrigger } from "./dropdown-controls/CollapsedGroupTrigger.tsx";
import { ShapeStylesMoreSpinner } from "./dropdown-controls/ShapeStylesMoreSpinner.tsx";
import { RibbonCommandButton } from "./direct-controls/RibbonCommandButton.tsx";
import { CheckBoxControl } from "./direct-controls/CheckBoxControl.tsx";
import { LabelControl } from "./direct-controls/LabelControl.tsx";
import { ShapeStyleTileControl } from "./direct-controls/ShapeStyleTileControl.tsx";

import { ComboBoxControl } from "./combo-controls/ComboBoxControl.tsx";
import { SpinnerControl } from "./combo-controls/SpinnerControl.tsx";
import { FontSizeControl } from "./combo-controls/FontSizeControl.tsx";
import { ThemeControl } from "./theme-controls/ThemeControl.tsx";
import { ColorPickerControl } from "./color-controls/ColorPickerControl.tsx";
import { TemplateRowControl } from "./combo-controls/TemplateRowControl.tsx";

export { ColorPickerControl } from "./color-controls/ColorPickerControl.tsx";
export { ComboBoxControl } from "./combo-controls/ComboBoxControl.tsx";
export { SpinnerControl } from "./combo-controls/SpinnerControl.tsx";
export { FontSizeControl } from "./combo-controls/FontSizeControl.tsx";
export { ShapeStyleTileControl } from "./direct-controls/ShapeStyleTileControl.tsx";

/** TASK 87: group caption shown under a classic group / inside a collapsed group.
 * The English label stays the config identity (thresholds, metrics, command ids);
 * only the displayed text follows the loaded resource language. */
const groupLabel = (
  d: Parameters<typeof resource>[0],
  group: IButtonGroup,
): string => {
  const fallback = group.label ?? group.buttonGroupName ?? "";
  const path = ribbonGroupLabelResources[fallback];
  return (path ? resource(d, `\${res.${path}}`) : "") || fallback;
};

/** Inside a collapsed-group flyout the trial renders small dropdown rows with their text
 *  (e.g. "Sum" / "Fill" / "Clear" in the Editing popup); on the ribbon strip they are icon-only. */
export { GroupFlyoutContext } from "./dropdown-controls/group-flyout-context.ts";

export function groupItems(group: IButtonGroup): {
  items: (ICommandGroup | string)[];
  direction: string;
  className?: string;
  rootNode?: ICommandGroup;
} {
  const raw = group.commandGroup;
  const children = raw.children ?? raw.commands ?? [];
  if (
    children.length === 1 &&
    typeof children[0] === "object" &&
    !children[0].command &&
    (children[0].children || children[0].commands)
  ) {
    const node = children[0] as ICommandGroup;
    return {
      items: node.children ?? node.commands ?? [],
      direction: node.direction ?? "row",
      className: node.className,
      rootNode: node,
    };
  }
  return {
    items: children as (ICommandGroup | string)[],
    direction: raw.direction ?? "row",
    className: raw.className,
  };
}

interface ClassicPanelProps {
  panel: IRibbonPanel;
}

export const ClassicPanel: FC<ClassicPanelProps> = ({
  panel,
}) => {
  const width = useRibbonWidth();
  const rules = ribbonCollapseThresholds[panel.id] ?? [];
  const collapsed = new Set(
    rules.filter((rule) => width <= rule.width).map((rule) => rule.label),
  );
  const folded = panel.buttonGroups.filter((group) =>
    collapsed.has(group.label ?? ""),
  );
  return (
    <>
      {panel.buttonGroups.map((group, index) => (
        <ClassicPanelGroup
          key={collapsed.has(group.label ?? "") ? `collapsed-${group.label ?? index}` : `${group.label ?? group.buttonGroupName ?? "group"}-${index}`}
          group={group}
          panelId={panel.id}
          collapsed={collapsed.has(group.label ?? "")}
          folded={folded}
        />
      ))}
    </>
  );
};

interface ClassicPanelGroupProps {
  group: IButtonGroup;
  panelId: string;
  collapsed: boolean;
  folded: IButtonGroup[];
}

const ClassicPanelGroup: FC<ClassicPanelGroupProps> = ({ group, panelId, collapsed, folded }) => {
  if (!collapsed) return <ClassicGroup group={group} />;
  const sameThumbnail = folded.filter(
    (candidate) =>
      candidate.thumbnailClass &&
      candidate.thumbnailClass === group.thumbnailClass,
  );
  const suffix =
    sameThumbnail.length > 1
      ? `-${sameThumbnail.indexOf(group) + 1}`
      : "";
  return <CollapsedGroup group={group} panelId={panelId} suffix={suffix} />;
};

interface ClassicGroupProps {
  group: IButtonGroup;
}

export const ClassicGroup: FC<ClassicGroupProps> = ({
  group,
}) => {
  const d = useDesigner();
  const { token } = theme.useToken();
  const layout = groupItems(group);
  const vertical = layout.direction === "vertical";
  const rootClass = `gc-designer-component-container gc-designer-flex-default${vertical ? " gc-designer-component-container-vertical" : ""}${layout.className ? ` ${layout.className}` : ""}`;
  const label = groupLabel(d, group);
  return (
    <div
      className={`gc-designer-ribbon-group${group.class ? ` ${group.class}` : ""}`}
      aria-label={label}
    >
      <div className="gc-designer-ribbon-group-content">
        <div className={rootClass} data-direction={layout.direction}>
          {layout.items.map((item, index) => (
            <ConfigNode key={nodeKey(item, index)} node={item} rootLevel />
          ))}
        </div>
      </div>
      <Typography.Text className="gc-designer-ribbon-group-title" style={{ paddingInline: token.paddingXXS }} ellipsis={{ tooltip: label }}>{label}</Typography.Text>
      {/* TASK 94: the trial's indicator buttons keep the raw machine name as aria-label
       * ("indicatorFonts" in every language), matching what dialog-launcher automation sees. */}
      {group.indicator && (
        <Button type="text" size="small"
          className="gc-designer-ribbon-group-indicator" tabIndex={-1}
          style={{ position: "absolute", width: token.fontSizeLG, height: token.fontSizeLG, padding: 0 }}
          aria-label={group.indicator}
          onClick={() => {
            const tabs: Record<string, string> = {
              indicatorFonts: "font",
              indicatorAlignment: "alignment",
              indicatorNumbers: "number",
            };
            const tab = tabs[group.indicator!];
            if (tab) d.showFormatCells(tab);
            else if (
              group.indicator === "indicatorPage" ||
              group.indicator === "indicatorSheet"
            )
              d.showPageSetup("page");
            else d.executeCommand(group.indicator!);
          }}
        >
          <span aria-hidden="true">↘</span>
        </Button>
      )}
    </div>
  );
};

export const collapsedGroupMetrics: Record<
  string,
  { width: number; height: number; twoLine?: boolean }
> = {
  Undo: { width: 55, height: 74 },
  Clipboard: { width: 64.38, height: 74 },
  Font: { width: 55, height: 74 },
  Alignment: { width: 66.38, height: 74 },
  Number: { width: 55.69, height: 74 },
  Styles: { width: 55, height: 74 },
  Cells: { width: 55, height: 74 },
  Editing: { width: 55, height: 74 },
  Tables: { width: 55, height: 74 },
  Charts: { width: 55, height: 74 },
  Illustrations: { width: 73.703125, height: 74 },
  Links: { width: 64.38, height: 74 },
  Controls: { width: 57.6875, height: 74 },
  Themes: { width: 55, height: 74 },
  "Page Setup": { width: 75, height: 86, twoLine: true },
  Background: { width: 75, height: 74 },
  "Scale to Fit": { width: 73.03125, height: 74 },
  "Sheet Options": { width: 75, height: 86, twoLine: true },
  Functions: { width: 75, height: 74 },
  "Functions Library": { width: 75, height: 86, twoLine: true },
  Names: { width: 55, height: 74 },
  "Formula Auditing": { width: 75, height: 86, twoLine: true },
  Calculation: { width: 72.38, height: 74 },
  "Data Binding": { width: 75, height: 86, twoLine: true },
  "Queries & Connections": { width: 75, height: 86, twoLine: true },
  "Sort & Filter": { width: 75, height: 86, twoLine: true },
  "Data Tools": { width: 69.484375, height: 74 },
  Outline: { width: 55, height: 74 },
  Forecast: { width: 55, height: 74 },
  "Show/Hide": { width: 71.03125, height: 74 },
  Zoom: { width: 55, height: 74 },
  Viewport: { width: 59.484375, height: 74 },
  "Spread Settings": { width: 75, height: 86, twoLine: true },
  "Sheet Settings": { width: 75, height: 86, twoLine: true },
  "Threaded Comments": { width: 75, height: 86, twoLine: true },
};
interface CollapsedGroupProps {
  group: IButtonGroup;
  panelId: string;
  suffix?: string;
}

export const CollapsedGroup: FC<CollapsedGroupProps> = ({
  group,
  panelId,
  suffix = "",
}) => {
  const d = useDesigner();
  const commandId = `ribbon.ribbonGroupId.${group.thumbnailGroupId ?? group.label ?? "group"}${suffix}`;
  const metrics = collapsedGroupMetrics[group.label ?? ""] ?? {
    width: 55,
    height: 74,
  };
  return (
    <CollapsedGroupTrigger group={group} commandId={commandId} metrics={metrics}
      menuKey={`group:${panelId}:${group.label ?? ""}`} shown={groupLabel(d, group)} />
  );
};

export function nodeKey(node: ICommandGroup | string, index: number): string {
  if (typeof node === "string") return `${node}-${index}`;
  return `${typeof node.command === "string" ? node.command : "node"}-${index}`;
}

/* Shape Styles quick tiles (TASK 55): the trial shows seven large "Abc" tiles in one row,
 * followed by a two-arrow spinner that opens the whole quick-style gallery. */
const SHAPE_STYLE_RE = /^shapeStyle[1-7]$/;

interface ConfigNodeProps {
  node: ICommandGroup | string;
  rootLevel?: boolean;
}

export const ConfigNode: FC<ConfigNodeProps> = ({
  node,
  rootLevel,
}) => {
  const d = useDesigner();
  if (typeof node === "string") {
    if (node === "separator")
      return rootLevel ? (
        <div className="gc-designer-ribbon-separator" />
      ) : (
        <div className="gc-designer-component-separator-vertical" />
      );
    if (SHAPE_STYLE_RE.test(node)) return <ShapeStyleTileControl name={node} />;
    if (node === "shapeStylesMore") return <ShapeStylesMoreSpinner />;
    return <CommandControl name={node} />;
  }
  if (node.type === "separator") {
    const compact = !rootLevel || !!node.className?.startsWith("rb-sep");
    return compact ? (
      <div
        className={`gc-designer-component-separator-vertical${node.className ? ` ${node.className}` : ""}`}
      />
    ) : (
      <div
        className={`gc-designer-ribbon-separator${node.className ? ` ${node.className}` : ""}`}
      />
    );
  }
  const commandName =
    typeof node.command === "string" ? node.command : undefined;
  if (commandName === "shapeStylesMore") return <ShapeStylesMoreSpinner />;
  if (node.command && typeof node.command === "object") {
    return (
      <Typography.Text strong>
        {resource(d, node.command.title ?? node.command.commandName ?? "")}
      </Typography.Text>
    );
  }
  if (node.children || node.commands) {
    if (commandName) {
      const cmd = commandOf(d, commandName);
      if (cmd?.type === "comboBox" || cmd?.type === "editableSelect")
        return <CommandControl name={commandName} />;
      return <DropdownControl name={commandName} node={node} />;
    }
    return (
      <div
        className={`gc-designer-component-container gc-designer-flex-default${node.direction === "vertical" ? " gc-designer-component-container-vertical" : ""}${node.className ? ` ${node.className}` : ""}`}
        data-direction={node.direction ?? "row"}
      >
        {(node.children ?? node.commands ?? []).map((child, index) => (
          <ConfigNode key={nodeKey(child, index)} node={child} />
        ))}
      </div>
    );
  }
  if (commandName) return <CommandControl name={commandName} />;
  return null;
};

interface CommandControlProps {
  name: string;
  node?: ICommandGroup;
}

export const CommandControl: FC<CommandControlProps> = ({
  name,
  node,
}) => {
  const d = useDesigner();
  const command = commandOf(d, name);
  if (!command) return null;
  const state = d.getCommandState(name);
  // TASK 74: the trial swaps the Table Binding launchers (Convert to/from Data Table) —
  // a command whose state says visible:false is not rendered on the strip either.
  if (state.visible === false) return null;
  const type = command.type ?? "button";
  // TASK 135: commands the official gates behind a ribbon context expression. In this
  // build a report sheet never enters design mode, so `reportSheetIsDesignModel` is false
  // and the button is not rendered (like the official on a normal sheet).
  if (command.visibleContext === "reportSheetIsDesignModel") return null;
  const text = commandText(d, command);
  const label = command.text ? text : "";
  const title = commandTitle(d, command, name) || name;
  // TASK 135: `uiDisabled` — official grey-out that does not live in getState().enabled.
  const disabled = state.enabled === false || state.uiDisabled === true;
  // TASK 135: the official draws Sheet Options dividers as context-guarded
  // `RibbonSeparator` commands, not config separators.
  if (type === "RibbonSeparator")
    return <div className="gc-designer-ribbon-separator" />;
  if (type === "SolidSpreadTemplate")
    return (
      <TemplateRowControl
        name={name}
        command={command}
        state={state}
        title={title}
        text={label}
        disabled={disabled}
      />
    );
  if (type === "checkbox" || type === "dbclickCheckbox")
    return (
      <CheckBoxControl
        name={name}
        command={command}
        state={state}
        title={title}
        text={label}
        disabled={disabled}
      />
    );
  if (name === "ThemeSetting" || name === "ThemeColors" || name === "ThemeFonts")
    return <ThemeControl name={name} title={title} />;
  if (type === "label")
    return (
      <LabelControl
        name={name}
        text={label || title}
        title={title}
        icon={command.iconClass}
        width={command.maxWidth}
      />
    );
  if (type === "spinner")
    return <SpinnerControl name={name} state={state} title={title} />;
  if (name === "fontSize")
    return (
      <FontSizeControl
        name={name}
        command={command}
        state={state}
        title={title}
      />
    );
  if (type === "comboBox" || type === "editableSelect")
    return (
      <ComboBoxControl
        name={name}
        command={command}
        state={state}
        title={title}
        text={label}
        editable={type === "editableSelect" || command.comboWidth === 100}
      />
    );
  if (type === "colorPicker")
    return (
      <ColorPickerControl
        name={name}
        command={command}
        state={state}
        title={title}
        disabled={disabled}
      />
    );
  if (
    type === "dropdown" ||
    type === "RibbonList" ||
    type === "RibbonSplitListItem" ||
    node?.children ||
    node?.commands
  )
    return <DropdownControl name={name} node={node} />;
  const big = isBig(d, command);
  return (
    <RibbonCommandButton
      name={name}
      command={command}
      title={title}
      text={big ? label || title : label}
      big={big}
      disabled={disabled}
    />
  );
};

export { DropdownControl } from "./dropdown-controls/DropdownControl.tsx";
export { isTrialLargeSplit } from "./dropdown-controls/large-split-commands.ts";

/* Toolbar mode ----------------------------------------------------------- */

interface ToolbarPanelProps {
  panel: IRibbonPanel;
}

export const ToolbarPanel: FC<ToolbarPanelProps> = ({
  panel,
}) => {
  const d = useDesigner();
  return (
    <>
      {panel.buttonGroups.map((group, index) => (
        <ToolbarGroup key={index} group={group} />
      ))}
      <Tooltip title={resource(d, "${res.ribbon.menus.moreOptions}") || "More Options"}>
        <Button type="text" size="small" className="gc-designer-ribbon-toolbar-overflow"
          aria-label={resource(d, "${res.ribbon.menus.moreOptions}") || "More Options"} tabIndex={-1}>
          ⋯
        </Button>
      </Tooltip>
    </>
  );
};
interface ToolbarGroupProps {
  group: IButtonGroup;
}

export const ToolbarGroup: FC<ToolbarGroupProps> = ({
  group,
}) => {
  const layout = groupItems(group);
  return (
    <div
      className={`gc-designer-ribbon-toolbar-group ${group.buttonGroupName?.toLowerCase().replace(/\W+/g, "-") ?? ""}`}
      data-group={group.buttonGroupName}
    >
      {layout.items.map((item, index) => (
        <ConfigNode key={nodeKey(item, index)} node={item} />
      ))}
    </div>
  );
};
