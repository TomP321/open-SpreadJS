/* Ribbon dropdown host and the menu contents it renders: plain command lists,
 * combo/list dropdowns, the group overflow menus, the Editing menu, function
 * galleries, the shape Size menu, the color menus, the Table and Cell Styles
 * galleries and the theme galleries. */
import React, { useEffect, useLayoutEffect, useRef } from "react";
import { useDesigner, useDesignerVersion } from "../store.ts";
import type { DesignerApi as Designer, RibbonMenuState } from "../designer-api.ts";
import type {
  IButtonGroup,
  ICommand,
  ICommandGroup,
} from "../types.ts";
import { functionGalleryCategories } from "../function-library.ts";
import { FunctionGalleryMenu } from "./function-controls/FunctionGalleryMenu.tsx";
import {
  FormControlGalleryMenu,
  ShapeGalleryMenu,
  SparklineGalleryMenu,
} from "../insert-ui.tsx";
import {
  commandOf,
  commandTitle,
  currentRibbon,
  resource,
} from "../app-helpers.ts";
import { resolveText, uiKey } from "../resolve.ts";
import { ribbonGroupLabelResources } from "./label-resources.ts";

/** TASK 87: labels rendered inside ribbon popups (`ribbon.menus` subtree). */
import { ColorMenu } from "./color-controls/ColorMenu.tsx";
import {
  ConfigNode,
  GroupFlyoutContext,
  groupItems,
  nodeKey,
} from "./controls.tsx";
import { ComboMenu } from "./combo-controls/ComboMenu.tsx";
import { dismissRibbonMenu } from "./menu-dismissal.ts";
import { TableGallery } from "./style-controls/TableGallery.tsx";
import { CellStylesGallery } from "./style-controls/CellStylesGallery.tsx";
import { PivotStyleGalleryMenu, ThemeGalleryMenu } from "./theme-galleries.tsx";
import {
  ChartPreviewGallery,
  chartPreviewGalleries,
  isChartPreviewGallery,
} from "./chart-galleries.tsx";
import { selectedCharts } from "../contextual-actions.ts";
import {
  chartElementDataLabelItems,
  chartElementMenuRows,
  chartHasSecondaryAxis,
} from "../contextual-ribbon.ts";
import {
  ChangeColorsGallery,
  ChartStyleGallery,
  QuickLayoutGallery,
} from "./chart-design-galleries.tsx";

import { RibbonCommandMenu } from "./menu-controls/RibbonCommandMenu.tsx";
import { HistoryListMenu } from "./menu-controls/HistoryListMenu.tsx";
import { ListDropdownMenu } from "./menu-controls/ListDropdownMenu.tsx";
import { PasteGalleryMenu } from "./paste-controls/PasteGalleryMenu.tsx";
import { ShapeSizeMenu } from "./shape-controls/ShapeSizeMenu.tsx";
import { ShapeStylesMoreMenu } from "./shape-controls/ShapeStylesMoreMenu.tsx";
import { PaperSizeMenu } from "./page-controls/PaperSizeMenu.tsx";
import { MarginsMenu } from "./page-controls/MarginsMenu.tsx";
import { ConditionalFormattingFlyout } from "./conditional-controls/ConditionalFormattingFlyout.tsx";
export { ConditionalFormattingFlyout } from "./conditional-controls/ConditionalFormattingFlyout.tsx";
export { MarginsMenu } from "./page-controls/MarginsMenu.tsx";
export { MARGIN_CANVAS_W, MARGIN_CANVAS_H, MARGIN_CARD_H, marginCardGeometry, paintMarginsCards } from "./page-controls/margins-painter.ts";
export { HISTORY_LABELS, historyLabels, historyUndoSteps } from "./menu-controls/history-model.ts";
export { MENU_ONLY_ICON } from "./menu-controls/menu-only-icons.ts";

/** Dropdowns whose items the trial renders flush-left with no icon column (TASK 51). */
const TEXT_ONLY_ICONS_MENUS = new Set([
  "breaks",
  "whatIfAnalysis",
  "viewportFreezePanes",
]);

const mk = (key: string): string => `\${res.ribbon.menus.${key}}`;
const mt = (designer: Designer, key: string, en: string): string =>
  resolveText(mk(key), designer.resources) || en;
/** TASK 113: the trial clamps the Format Table gallery to the space left under the ribbon
 *  (host height − gallery top − 26 px; measured 576 px visible at a 720 px host, natural
 *  614 px at 800 px) and scrolls inside it with overflow auto. */
export function galleryMaxHeightFor(hostHeight: number, top: number): number {
  return Math.max(200, hostHeight - top - 26);
}

export function RibbonMenu(): React.ReactElement | null {
  const d = useDesigner();
  useDesignerVersion();
  const menu = d.openMenu;
  useEffect(() => {
    // Trial behaviour (TASK 60 item 1): ANY pointer press outside the open dropdown dismisses it —
    // including presses on the sheet grid and on other ribbon controls. It must run in the capture
    // phase of pointerdown: the grid cancels its pointerdown, which suppresses the compatibility
    // mousedown, so a mousedown listener never sees clicks on the cells (see ribbon/menu-dismissal.ts).
    const close = (event: PointerEvent): void =>
      dismissRibbonMenu(d, menu, event.target as HTMLElement);
    const key = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        d.openMenu = null;
        d.invalidate();
      }
    };
    document.addEventListener("pointerdown", close, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", close, true);
      document.removeEventListener("keydown", key);
    };
  }, [d, menu]);
  if (!menu) return null;
  // TASK 156 (`.probe/t156/dbg-cf.mjs`): the trial keeps a group flyout open when a control
  // inside it opens its own popup — render the whole open chain, parent first.
  const stack: RibbonMenuState[] = [];
  for (let m: RibbonMenuState | undefined = menu; m; m = m.parent) stack.unshift(m);
  return (
    <>
      {stack.map((m) => (
        <MenuPopup key={m.nonce} menu={m} />
      ))}
    </>
  );
}

/** One ribbon dropdown popup (the leaf or one link of the open chain above). */
function MenuPopup({ menu }: { menu: RibbonMenuState }): React.ReactElement {
  const d = useDesigner();
  const hostRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const host = d.host.getBoundingClientRect();
    const overflow = rect.right - (host.right - 6);
    if (overflow > 0.5)
      el.style.left = `${parseFloat(el.style.left) - overflow}px`;
  }, [menu.command, menu.anchor.left, menu.anchor.top, d]);
  const command = commandOf(d, menu.command);
  const node = findNode(d, menu.command);
  const hostRect = d.host.getBoundingClientRect();
  const panelRect = hostRef.current?.getBoundingClientRect();
  let left = menu.anchor.left - hostRect.left;
  let top = menu.anchor.bottom - hostRect.top;
  if (menu.anchor.width === 0) {
    const control = d.host.querySelector(
      `[data-command="ribbon.${menu.command}"]`,
    ) as HTMLElement | null;
    const rect = control?.getBoundingClientRect();
    if (rect) {
      left = rect.left - hostRect.left;
      top = rect.bottom - hostRect.top + 1;
    }
  }
  // Widths/heights of the Insert-tab galleries as measured in the trial's DOM.
  const insertGalleries: Record<string, { width: number; maxHeight?: number }> =
    {
      insertShape: { width: 350, maxHeight: undefined },
      shapeFormatInsertShapes: { width: 350, maxHeight: undefined },
      insertFormControlShape: { width: 200 },
      sparklineGallery: { width: 490 },
      // TASK 74: Chart Design gallery popups (outer rects measured on the trial,
      // `.probe/t74/measure29-official.json`: 200×232 / 235×510 / 915×308).
      quickLayout: { width: 200, maxHeight: 232 },
      quickLayoutListContent: { width: 200, maxHeight: 232 },
      changeColors: { width: 235, maxHeight: 510 },
      chartStyle: { width: 915, maxHeight: 308 },
      pivotTableStyle: { width: 520, maxHeight: undefined },
      ThemeSetting: { width: 286, maxHeight: 440 },
      ThemeColors: { width: 250, maxHeight: 420 },
      ThemeFonts: { width: 235, maxHeight: 420 },
    };
  // Chart-preview galleries: outer host sizes measured from the trial DOM (TASK 60 item 2).
  const gallery =
    insertGalleries[menu.command] ??
    (isChartPreviewGallery(menu.command)
      ? {
          width: chartPreviewGalleries[menu.command].width,
          maxHeight: chartPreviewGalleries[menu.command].height,
        }
      : undefined);
  const isGallery =
    menu.command === "formatTable2" || menu.command === "cellStyles";
  // The trial sizes a function gallery to its longest function name.
  const isConditionalGallery = ["dataBar", "colorScalesList", "iconSetList"].includes(menu.command);
  const isFunctionGallery =
    menu.command === "moreFunctions" ||
    menu.command in functionGalleryCategories;
  if (isFunctionGallery)
    return <FunctionGalleryMenu command={menu.command} left={left} top={top} hostRef={hostRef} />;
  // TASK 157 item 8 (`.probe/t157/k41-undolist-labels.mjs`): the Undo/Redo list leaves open a
  // history list built from the workbook's undo manager (rows 92x28 at the leaf's left).
  if (menu.command === "undoList" || menu.command === "redoList")
    return (
      <div
        ref={hostRef}
        className="gc-designer-ribbon-dropdown gc-designer-ribbon-menu-host"
        style={{ position: "absolute", left, top, zIndex: 10000, width: "max-content",
          maxWidth: hostRect.width > 12 ? hostRect.width - 12 : undefined }}
      >
        <HistoryListMenu menu={menu} />
      </div>
    );
  const maxWidth = command?.dropdownMaxWidth ?? 500;
  const isChartGallery = isChartPreviewGallery(menu.command)
    || ["quickLayout", "quickLayoutListContent", "changeColors", "chartStyle"].includes(menu.command);
  const availableWidth = hostRect.width - 12;
  const galleryWidth = isChartGallery && gallery && availableWidth > 0
    ? Math.min(gallery.width, availableWidth)
    : (gallery?.width ?? 0);
  const galleryHeight = isChartGallery && gallery?.maxHeight && hostRect.height > 0
    ? Math.min(gallery.maxHeight, galleryMaxHeightFor(hostRect.height, top))
    : gallery?.maxHeight;
  const isGroupMenu = menu.command.startsWith("group:");
  // Flip only when the menu's *known* width would overflow the ribbon (the trial opens at the
  // button left unless that overflows). Unknown-width menus must not flip on an estimate
  // (TASK 51: cellsFormat is really 171.7px wide and opens at its button); they are corrected
  // after render instead, which is exactly the trial behaviour.
  const flipWidth =
    galleryWidth ||
    (menu.command === "cellStyles"
      ? 644
      : menu.command === "formatTable2"
        ? 520
        : menu.command === "pasteAll"
          ? 175
          : menu.command === "margins"
            ? 270
            : menu.command === "paperSize"
              ? 170
              : menu.command === "conditionFormat" ||
                  menu.command === "ribbonNumberFormat"
                ? 185.72
                : menu.command === "fontFamily"
                  ? 131.578
                  : (command?.dropdownMaxWidth ?? 0));
  if (!isGroupMenu && flipWidth && left + flipWidth > hostRect.width - 6)
    left = Math.max(6, hostRect.width - flipWidth - (isGallery ? 10 : 6));
  const formatTableMaxHeight = galleryMaxHeightFor(hostRect.height, top);
  const styleGalleryWidth = Math.min(menu.command === "cellStyles" ? 644 : 520,
    availableWidth > 0 ? availableWidth : Infinity);
  /* TASK 158 (`.probe/t158/v26.json`, both sides at a 956px host): the trial Shapes gallery is a
   * fixed-height scroll box — natural 610 px, and the TASK 113 clamp (`host − top − 26`) only
   * kicks in when the host is shorter than that. Ours capped it at the 576 px measured on the
   * 720 px host, which shrank the popup 34 px on a tall host. */
  const insertGalleryMaxHeight =
    menu.command === "insertShape" || menu.command === "shapeFormatInsertShapes"
      ? Math.min(610, formatTableMaxHeight)
      : undefined;
  if (panelRect) {
    /* element rendered; no-op keeps tests deterministic */
  }
  const isColor = command?.type === "colorPicker";
  const isCombo =
    command?.type === "comboBox" || command?.type === "editableSelect";
  // Native Ant Design command lists grow with their captions and consumer font size.
  const isCommandList = !isColor && !isCombo && !isGroupMenu && !gallery && !isGallery
    && !["namedCellTemplates", "dataBar", "colorScalesList", "iconSetList", "pasteAll",
      "margins"].includes(menu.command);
  // Combo popups match the trial: as wide as the combo box itself (TASK 51: fitPageWidth 83.36px).
  // The trial also allows a few narrow non-combo popups below the 120px CSS floor.
  const narrowWidths: Record<string, number> = {
    calculationOptionsPanel: 108.36,
  };
  const explicitWidth =
    galleryWidth ||
    (menu.command === "fontFamily"
      ? 131.578
      : menu.command === "sparklineWeight"
        ? 147
        : menu.command === "ribbonNumberFormat" ||
            menu.command === "conditionFormat"
          ? 185.72
          : menu.command === "pasteAll"
            ? 175
            : menu.command === "margins"
              ? 270
              : menu.command === "paperSize"
                ? 170
                : isCombo && command?.comboWidth
                  ? command.comboWidth + 3.36
                  : narrowWidths[menu.command]);
  return (
    <div
      ref={hostRef}
      className={`gc-designer-root en gc-designer-ribbon-dropdown${isCombo ? " sd-combo-dropdown" : ""}${isGroupMenu ? " gc-designer-group-menu" : ""}${menu.command === "conditionFormat" ? " gc-designer-condition-menu" : ""}${menu.command === "sparklineGallery" ? " sparklineGallery-dropdown-container" : ""}${menu.command === "margins" ? " gc-designer-ribbon-margins" : ""}${isChartPreviewGallery(menu.command) ? " gc-designer-large-icon" : ""} gc-designer-dropdown-slide-in`}
      // TASK 113: the trial clamps the Format Table gallery to the space left under the
      // ribbon (see `galleryMaxHeightFor`) and scrolls inside when clamped. The fixed 512 px
      // cap from TASK 111 was a regression against the 0.5 % gate at 800 px height.
      style={{
        left,
        top,
        minWidth: explicitWidth && !isGallery && !isCommandList ? explicitWidth : undefined,
        maxWidth: (isCommandList || isConditionalGallery) && availableWidth > 0 ? availableWidth : isGallery
          ? styleGalleryWidth
          : galleryWidth || maxWidth,
        maxHeight: isGallery || isConditionalGallery
          ? formatTableMaxHeight
          : (insertGalleryMaxHeight ?? galleryHeight),
        overflowY: isGallery || isConditionalGallery || insertGalleryMaxHeight ? "auto" : undefined,
        width: isCommandList ? "max-content" : isGallery
          ? styleGalleryWidth
          : explicitWidth,
        zIndex: 10000,
      }}
      role="menu"
      aria-label={
        (isChartPreviewGallery(menu.command) || menu.command === "pasteAll" || isGallery || isConditionalGallery)
          ? commandTitle(d, command, menu.command) || undefined
          : undefined
      }
    >
      {menu.command.startsWith("group:") ? (
        <GroupMenu command={menu.command} />
      ) : menu.command === "ribbonGroupEditing" ? (
        <EditingMenu />
      ) : isChartPreviewGallery(menu.command) ? (
        <ChartPreviewGallery command={menu.command} />
      ) : menu.command === "insertShape" ||
        menu.command === "shapeFormatInsertShapes" ? (
        <ShapeGalleryMenu />
      ) : menu.command === "shapeSize" ? (
        <ShapeSizeMenu />
      ) : menu.command === "sparklineGallery" ? (
        <SparklineGalleryMenu />
      ) : menu.command === "pivotTableStyle" ? (
        <PivotStyleGalleryMenu />
      ) : menu.command === "quickLayout" ||
        menu.command === "quickLayoutListContent" ? (
        <QuickLayoutGallery />
      ) : menu.command === "changeColors" ? (
        <ChangeColorsGallery />
      ) : menu.command === "chartStyle" ? (
        <ChartStyleGallery />
      ) : menu.command === "insertFormControlShape" ? (
        <FormControlGalleryMenu />
      ) : menu.command === "ThemeSetting" ||
        menu.command === "ThemeColors" ||
        menu.command === "ThemeFonts" ? (
        <ThemeGalleryMenu command={menu.command} />
      ) : menu.command === "namedCellTemplates" ? (
        <NamedCellTemplatesMenu />
      ) : isGallery && menu.command === "formatTable2" ? (
        <TableGallery />
      ) : isGallery ? (
        <CellStylesGallery />
      ) : isColor ? (
        <ColorMenu command={menu.command} />
      ) : isCombo ? (
        <ComboMenu command={menu.command} />
      ) : menu.command === "dataBar" ||
        menu.command === "colorScalesList" ||
        menu.command === "iconSetList" ? (
        <ConditionalFormattingFlyout command={menu.command} />
      ) : menu.command === "addChartElement" ? (
        <MenuList
          node={pruneAddChartElementMenu(d, node)}
          command={command}
          level={0}
        />
      ) : Array.isArray(command?.dropdownList) &&
        command.dropdownList.length ? (
        <ListDropdownMenu command={menu.command} />
      ) : menu.command === "pasteAll" ? (
        <PasteGalleryMenu node={node} renderGallery={renderMenuGallery} />
      ) : menu.command === "shapeStylesMore" ? (
        <ShapeStylesMoreMenu />
      ) : menu.command === "margins" ? (
        <MarginsMenu />
      ) : menu.command === "paperSize" ? (
        <PaperSizeMenu />
      ) : (
        <MenuList
          node={node}
          command={command}
          level={0}
          textOnly={TEXT_ONLY_ICONS_MENUS.has(menu.command)}
        />
      )}
    </div>
  );
}

function findGroup(
  d: Designer,
  panelId: string,
  label: string,
): IButtonGroup | undefined {
  const { panels } = currentRibbon(d);
  const panel =
    panels.find((candidate) => candidate.id === panelId) ??
    panels.find((candidate) => candidate.id === d.activeTab) ??
    panels[0];
  return panel?.buttonGroups.find((group) => group.label === label);
}

function GroupMenu({ command }: { command: string }): React.ReactElement {
  const d = useDesigner();
  const [, panelId, ...labelParts] = command.split(":");
  const label = labelParts.join(":");
  const group = findGroup(d, panelId, label);
  if (!group) return <div className="gc-designer-ribbon-menu-list" />;
  const groupLabel = (en: string): string => {
    const path = ribbonGroupLabelResources[en];
    return (path ? resource(d, `\${res.${path}}`) : "") || en;
  };
  const layout = groupItems(group);
  return (
    <div
      className="gc-designer-group-dropdown"
      role="menu"
      aria-label={groupLabel(group.label ?? group.buttonGroupName ?? "")}
    >
      <GroupFlyoutContext.Provider value={true}>
        <div
          className={`gc-designer-group-dropdown-content gc-designer-component-container gc-designer-flex-default${layout.direction === "vertical" ? " gc-designer-component-container-vertical" : ""}${layout.className ? ` ${layout.className}` : ""}`}
          data-direction={layout.direction}
        >
          {layout.items.map((item, index) => (
            <ConfigNode key={nodeKey(item, index)} node={item} />
          ))}
        </div>
      </GroupFlyoutContext.Provider>
      <div className="gc-designer-group-dropdown-title">
        {groupLabel(group.label ?? group.buttonGroupName ?? "")}
      </div>
    </div>
  );
}

function EditingMenu(): React.ReactElement {
  const items = [
    "editingAutoSum",
    "editingFillDown",
    "clear",
    "editingSortFilter",
    "editingFind",
  ];
  return (
    <RibbonCommandMenu nodes={items} renderGallery={renderMenuGallery} />
  );
}

function findNode(
  d: Designer,
  commandName: string,
): ICommandGroup | string | undefined {
  const { panels } = currentRibbon(d);
  const root = panels.find((p) => p.id === d.activeTab) ?? panels[0];
  let found: ICommandGroup | string | undefined;
  const walk = (node: ICommandGroup | string): void => {
    if (found) return;
    if (typeof node === "string") {
      if (node === commandName) found = node;
      return;
    }
    if (node.command === commandName) {
      found = node;
      return;
    }
    for (const child of [...(node.children ?? []), ...(node.commands ?? [])])
      walk(child as ICommandGroup | string);
  };
  for (const group of root?.buttonGroups ?? []) walk(group.commandGroup);
  return found;
}

/**
 * TASK 116: the trial prunes the "Add Chart Element" flyout to what the SELECTED chart can
 * actually use (measured type-by-type on `?side=official`: a pie chart offers only Chart
 * Title / Data Labels / Legend, a radar chart drops Axis Titles, Error Bars and Trendline,
 * the funnel/waterfall family drops Error Bars and Trendline, the Data Labels positions
 * change per family, and the Secondary-axis rows only appear on a chart that has a
 * secondary axis). Our config keeps the full command tree (so every trial command name is
 * registered); the flyout is filtered here at render time.
 */
export function pruneAddChartElementMenu(
  d: Designer,
  node?: ICommandGroup | string,
): ICommandGroup | string | undefined {
  const chart = selectedCharts(d)[0];
  if (!chart || typeof node !== "object" || !node) return node;
  const type = Number(chart.chartType());
  const rows = chartElementMenuRows(type);
  const labelItems = chartElementDataLabelItems(type);
  const secondary = chartHasSecondaryAxis(chart);
  const rowOf = (name: string): string => {
    if (name.startsWith("axisTitles")) return "axisTitles";
    if (name.startsWith("axes")) return "axes";
    if (name.startsWith("chartTitle")) return "chartTitle";
    if (name.startsWith("errorBar")) return "errorBars";
    if (name.startsWith("gridLines")) return "gridLines";
    if (name.startsWith("dataLabel")) return "dataLabels";
    if (name.startsWith("legend")) return "legend";
    if (name.startsWith("trendline")) return "trendline";
    return name;
  };
  const isSeparator = (item: ICommandGroup | string): boolean =>
    item === "separator" ||
    (typeof item === "object" &&
      !!item &&
      (item as ICommandGroup).type === "separator");
  const keep = (item: ICommandGroup | string): boolean => {
    if (isSeparator(item)) return true;
    const name =
      typeof item === "string"
        ? item
        : String((item as ICommandGroup).command ?? "");
    if (/Secondary/.test(name)) return secondary;
    const row = rowOf(name);
    if (!rows.includes(row)) return false;
    if (
      row === "dataLabels" &&
      ![
        "dataLabels",
        "dataLabelsNone",
        "dataLabelsMoreDataLabelsOption",
      ].includes(name) &&
      !labelItems.includes(name)
    )
      return false;
    return true;
  };
  const tidy = (
    items: (ICommandGroup | string)[],
  ): (ICommandGroup | string)[] => {
    const kept = items.filter(keep);
    while (kept.length && isSeparator(kept[0])) kept.shift();
    while (kept.length && isSeparator(kept[kept.length - 1])) kept.pop();
    return kept.filter(
      (item, index) =>
        !isSeparator(item) || index === 0 || !isSeparator(kept[index - 1]),
    );
  };
  const mapChildren = (group: ICommandGroup): ICommandGroup =>
    Array.isArray(group.children)
      ? {
          ...group,
          children: tidy(group.children as (ICommandGroup | string)[]).map(
            (child) =>
              typeof child === "object" &&
              Array.isArray((child as ICommandGroup).children)
                ? mapChildren(child as ICommandGroup)
                : child,
          ),
        }
      : group;
  return mapChildren(node as ICommandGroup);
}

function MenuList({ node, command, textOnly = false }: {
  node?: ICommandGroup | string;
  command?: ICommand;
  level: number;
  textOnly?: boolean;
}): React.ReactElement {
  const nodes = typeof node === "object"
    ? [...(node.children ?? []), ...(node.commands ?? [])]
    : command?.subCommands ?? [];
  return <RibbonCommandMenu nodes={nodes} textOnly={textOnly} renderGallery={renderMenuGallery} />;
}

function renderMenuGallery(name: string): React.ReactNode {
  if (["dataBar", "colorScalesList", "iconSetList"].includes(name))
    return <ConditionalFormattingFlyout command={name} />;
  return null;
}

/* --- Named Cell Templates gallery (TASK 55) --------------------------------------------
 * The trial shows the built-in named cell-style templates in a card gallery (preview card
 * with the caption underneath, grouped under bold section titles). Every preview here is
 * our own simplified vector/HTML drawing of the corresponding motif. */

type TemplatePreview = React.ReactNode;
const td = (
  v: string,
  color?: string,
  align: "left" | "right" = "right",
): React.ReactElement => (
  <div
    style={{
      fontSize: 7,
      lineHeight: "9px",
      color: color ?? "#333333",
      textAlign: align,
      whiteSpace: "nowrap",
    }}
  >
    {v}
  </div>
);
const bar = (
  width: number,
  color: string,
  value: string,
  alignRight = false,
): React.ReactElement => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      height: 9,
      position: "relative",
    }}
  >
    <div
      style={{
        width,
        background: color,
        height: 7,
        marginLeft: alignRight ? "auto" : 0,
      }}
    />
    <span
      style={{ fontSize: 7, position: "absolute", right: 2, color: "#333333" }}
    >
      {value}
    </span>
  </div>
);
const namedTemplates: Array<{
  title: string;
  cards: Array<[string, string, TemplatePreview]>;
}> = [
  {
    title: "Financial",
    cards: [
      [
        "Financial Amount",
        "12,500.50",
        <div key="p">
          {td("12,500.50")}
          {td("-3,200.75", "#c00000")}
          {td("8,900.00")}
          {td("-1,500.25", "#c00000")}
          {td("45,000.00")}
        </div>,
      ],
      [
        "Growth Rate",
        "12.50%",
        <div key="p">
          {td("12.50%", "#2e9e3f")}
          {td("-5.00%", "#c00000")}
          {td("32.00%", "#2e9e3f")}
          {td("-15.00%", "#c00000")}
          {td("8.00%", "#2e9e3f")}
        </div>,
      ],
      [
        "Budget Variance",
        "+5,000.00",
        <div key="p">
          {bar(34, "#a1dcb6", "+5,000.00")}
          {bar(26, "#f7c5c0", "-2,500.00")}
          {bar(10, "#f2e5b3", "0.00")}
          {bar(22, "#a1dcb6", "+8,000.00")}
          {bar(12, "#f7c5c0", "-1,200.00")}
        </div>,
      ],
      [
        "Currency",
        "$1,299.99",
        <div key="p">
          {td("$1,299.99")}
          {td("$49.99")}
          {td("$899.00")}
          {td("$2,500.00")}
          {td("$150.50")}
        </div>,
      ],
      [
        "Accounting",
        "$ 15,000.00",
        <div key="p">
          {td("$  15,000.00")}
          {td("$   (7,500.00)", "#c00000")}
          {td("$         -")}
          {td("$  25,000.00")}
          {td("$   (3,200.00)", "#c00000")}
        </div>,
      ],
    ],
  },
  {
    title: "Status & Scoring",
    cards: [
      [
        "Workflow Status",
        "Completed",
        <div key="p">
          {["#c9ecc4", "#b9ddf7", "#e7e7e7", "#f7c5c0", "#c9ecc4"].map(
            (c, i) => (
              <div
                key={i}
                style={{
                  background: c,
                  fontSize: 7,
                  textAlign: "center",
                  height: 9,
                  lineHeight: "9px",
                }}
              >
                {
                  [
                    "Completed",
                    "In Progress",
                    "Not Started",
                    "Blocked",
                    "Completed",
                  ][i]
                }
              </div>
            ),
          )}
        </div>,
      ],
      [
        "Completion Bar",
        "100%",
        <div key="p">
          {bar(70, "#7fb2e5", "100%", true)}
          {bar(52, "#a6c9ee", "75%", true)}
          {bar(36, "#c2d9f2", "50%", true)}
          {bar(22, "#d8e8f7", "25%", true)}
          {bar(4, "#ececec", "0%", true)}
        </div>,
      ],
      [
        "Priority Level",
        "High",
        <div key="p">
          {[
            ["High", "#f2b8a0"],
            ["Medium", "#fbe3a1"],
            ["Low", "#bfe6c4"],
            ["High", "#f2b8a0"],
            ["Medium", "#fbe3a1"],
          ].map(([t, c], i) => (
            <div
              key={i}
              style={{
                background: c,
                fontSize: 7,
                textAlign: "center",
                height: 9,
                lineHeight: "9px",
              }}
            >
              {t}
            </div>
          ))}
        </div>,
      ],
      [
        "Due Date",
        "2020-06-15",
        <div key="p">
          {[
            "2020-06-15",
            "2024-08-20",
            "2025-12-01",
            "2028-03-15",
            "2036-07-10",
          ].map((dt, i) => (
            <div
              key={i}
              style={{
                background: [
                  "#f2b8a0",
                  "#fbe3a1",
                  "#bfe6c4",
                  "#bfe6c4",
                  "#bfe6c4",
                ][i],
                fontSize: 7,
                textAlign: "center",
                height: 9,
                lineHeight: "9px",
              }}
            >
              {dt}
            </div>
          ))}
        </div>,
      ],
      [
        "Grade Score",
        "95",
        <div key="p">
          {[
            ["95", "#c9ecc4"],
            ["82", "#c9ecc4"],
            ["74", "#fbe3a1"],
            ["65", "#fbe3a1"],
            ["55", "#f2b8a0"],
          ].map(([v, c], i) => (
            <div
              key={i}
              style={{
                background: c,
                fontSize: 7,
                textAlign: "center",
                height: 9,
                lineHeight: "9px",
              }}
            >
              {v}
            </div>
          ))}
        </div>,
      ],
      [
        "Inventory Level",
        "50",
        <div key="p">
          {[
            ["50", "#fbe3a1"],
            ["200", "#f7cf9f"],
            ["600", "#c9ecc4"],
            ["80", "#f2e5b3"],
            ["350", "#f7cf9f"],
          ].map(([v, c], i) => (
            <div
              key={i}
              style={{
                background: c,
                fontSize: 7,
                textAlign: "right",
                height: 9,
                lineHeight: "9px",
                paddingRight: 3,
              }}
            >
              {v}
            </div>
          ))}
        </div>,
      ],
      [
        "Star Rating",
        "\u2605\u2605\u2605",
        <div
          key="p"
          style={{ fontSize: 9, color: "#8cb4e2", letterSpacing: 2 }}
        >
          {"\u2605\u2605\u2605\u2606\u2606"}
          <div>{"\u2605\u2605\u2606\u2606\u2606"}</div>
          <div>{"\u2605\u2606\u2606\u2606\u2606"}</div>
        </div>,
      ],
      [
        "Yes/No Toggle",
        "Yes",
        <div key="p" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <span
            style={{
              background: "#7fb2e5",
              color: "#fff",
              borderRadius: 7,
              fontSize: 6,
              padding: "1px 7px",
            }}
          >
            Yes
          </span>
          <span
            style={{
              background: "#d6d6d6",
              borderRadius: 7,
              fontSize: 6,
              padding: "1px 7px",
            }}
          >
            No
          </span>
          <span
            style={{
              background: "#7fb2e5",
              color: "#fff",
              borderRadius: 7,
              fontSize: 6,
              padding: "1px 7px",
            }}
          >
            Yes
          </span>
          <span
            style={{
              background: "#d6d6d6",
              borderRadius: 7,
              fontSize: 6,
              padding: "1px 7px",
            }}
          >
            No
          </span>
        </div>,
      ],
    ],
  },
  {
    title: "Data & Interaction",
    cards: [
      [
        "Heat Map",
        "Heat Map",
        <div
          key="p"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 1,
          }}
        >
          {[
            "#3579c9",
            "#9dc3e6",
            "#3579c9",
            "#e8eef6",
            "#9dc3e6",
            "#e8eef6",
            "#f2b8a0",
            "#9dc3e6",
            "#e8eef6",
            "#f2b8a0",
            "#e03b3b",
            "#f2b8a0",
            "#9dc3e6",
            "#e8eef6",
            "#f2b8a0",
            "#9dc3e6",
          ].map((c, i) => (
            <span key={i} style={{ background: c, height: 8 }} />
          ))}
        </div>,
      ],
      [
        "Editable Field",
        "Editable Field",
        <div key="p">
          <div
            style={{ border: "1px solid #8cb4e2", height: 9, marginBottom: 3 }}
          />
          <div
            style={{ border: "1px solid #8cb4e2", height: 9, marginBottom: 3 }}
          />
          <div style={{ border: "1px solid #d0d0d0", height: 9 }} />
        </div>,
      ],
      [
        "Top/Bottom",
        "Top/Bottom",
        <div key="p">
          {["#f2b8a0", "#fbe3a1", "#c9ecc4", "#e8eef6"].map((c, i) => (
            <div
              key={i}
              style={{
                height: 8,
                background: `linear-gradient(90deg, ${c} 30%, #ffffff 30%)`,
              }}
            />
          ))}
        </div>,
      ],
      [
        "Duplicate Check",
        "Duplicate Check",
        <div
          key="p"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 1,
          }}
        >
          {[
            "#e8eef6",
            "#f2b8a0",
            "#e8eef6",
            "#f2b8a0",
            "#e8eef6",
            "#e8eef6",
            "#e8eef6",
            "#e8eef6",
            "#f2b8a0",
          ].map((c, i) => (
            <span key={i} style={{ background: c, height: 9 }} />
          ))}
        </div>,
      ],
      [
        "Email Address",
        "Email",
        <div key="p">
          {[
            "\u2500\u2500\u2500\u2500",
            "\u2500\u2500\u2500\u2500",
            "\u2500\u2500\u2500\u2500",
          ].map((v, i) => (
            <div
              key={i}
              style={{
                color: "#2e74c9",
                textDecoration: "underline",
                fontSize: 7,
                lineHeight: "10px",
              }}
            >
              {v}
            </div>
          ))}
        </div>,
      ],
      [
        "Active Row",
        "Active Row",
        <div key="p">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 8,
                marginBottom: 1,
                background: i === 1 ? "#c5ddf5" : "#ffffff",
                border: i === 1 ? "1px solid #6b9fd8" : "1px solid #ececec",
              }}
            />
          ))}
        </div>,
      ],
      [
        "Hover Row",
        "Hover Row",
        <div key="p">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 8,
                marginBottom: 1,
                background: i === 2 ? "#eaf1f9" : "#ffffff",
                border: "1px solid #ececec",
              }}
            />
          ))}
        </div>,
      ],
      [
        "Crosshair",
        "Crosshair",
        <div key="p" style={{ position: "relative", height: 40 }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 8,
                marginBottom: 1,
                background: "#fff",
                border: "1px solid #ececec",
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: "40%",
              width: 12,
              background: "#eaf1f9",
            }}
          />
        </div>,
      ],
    ],
  },
];

function NamedCellTemplatesMenu(): React.ReactElement {
  const d = useDesigner();
  return (
    <div className="gc-designer-ribbon-menu-list sd-named-templates">
      {namedTemplates.map((section) => (
        <div key={section.title}>
          <div className="gc-designer-ribbon-menu-group-title">
            {mt(d, uiKey(section.title), section.title)}
          </div>
          <div className="sd-named-template-grid">
            {section.cards.map(([name, value, preview]) => (
              <div
                key={name}
                className="sd-named-template-card"
                role="menuitem"
                aria-label={name}
                title={name}
                data-command={`menu.namedCellTemplatesListContent.${name}`}
                data-value={name}
              >
                <div className="sd-named-template-preview" data-value={value}>
                  {preview}
                </div>
                <div className="sd-named-template-caption">{name}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
