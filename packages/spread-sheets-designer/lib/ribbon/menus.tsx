/* Ribbon dropdown host and the menu contents it renders: plain command lists,
 * combo/list dropdowns, the group overflow menus, the Editing menu, function
 * galleries, the shape Size menu, the color menus, the Table and Cell Styles
 * galleries and the theme galleries. */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDesigner, useDesignerVersion } from "../store.ts";
import type { DesignerApi as Designer, RibbonMenuState } from "../designer-api.ts";
import type {
  IButtonGroup,
  ICommand,
  ICommandGroup,
  IListGroupItemData,
} from "../types.ts";
import { printInfoInternals, printInfoOf, shapesOf } from "../core-internals.ts";
import { DesignerIcon } from "../icons.tsx";
import {
  cellStyleGroups,
  customCellStyles,
  formatList,
} from "../commands/actions.ts";
import { currentMarginPreset, currentPaperName } from "../designer-state.ts";
import { paintCanvas } from "../dialogs/DataDialogs.tsx";
import { MARGIN_PRESETS, PAPER_ITEMS } from "../page-setup.ts";
import {
  functionCategoryDisplay,
  functionDisplayName,
  functionGalleryCategories,
  moreFunctionCategories,
  ribbonFunctions,
} from "../function-library.ts";
import {
  FormControlGalleryMenu,
  ShapeGalleryMenu,
  SparklineGalleryMenu,
} from "../insert-ui.tsx";
import {
  commandOf,
  commandText,
  commandTitle,
  currentRibbon,
  resource,
} from "../app-helpers.ts";
import { localizedText, resolveText, uiKey } from "../resolve.ts";
import { ribbonGroupLabelResources } from "./label-resources.ts";

/** TASK 87: labels rendered inside ribbon popups (`ribbon.menus` subtree). */
import {
  standardColors,
  themeColorBases,
  themeColorNames,
  themeColorTints,
  themeSwatchColor,
} from "../color-gallery.ts";
import {
  ConfigNode,
  GroupFlyoutContext,
  groupItems,
  nodeKey,
  ShapeStyleTileControl,
} from "./controls.tsx";
import { dismissRibbonMenu } from "./menu-dismissal.ts";
import {
  customTableThemeTiles,
  TablePreview,
  type PreviewTheme,
} from "../dialogs/TableStyleDialogs.tsx";
import { PivotStyleGalleryMenu, ThemeGalleryMenu } from "./theme-galleries.tsx";
import {
  ChartPreviewGallery,
  chartPreviewGalleries,
  isChartPreviewGallery,
} from "./chart-galleries.tsx";
import { selectedCharts, sparklineWeightItems } from "../contextual-actions.ts";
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

/** Dropdowns whose items the trial renders flush-left with no icon column (TASK 51). */
const TEXT_ONLY_ICONS_MENUS = new Set([
  "breaks",
  "whatIfAnalysis",
  "viewportFreezePanes",
]);

const submenuWidths: Record<string, number> = {
  highlightCellsRules: 169.06,
  topBottomRules: 160.38,
  dataBar: 126,
  colorScalesList: 170,
  iconSetList: 230,
  clearRules: 202.06,
};
/** Submenu parents the trial renders as tall rows with a big (32px) left icon (TASK 55:
 *  the five category rows of the Conditional Formatting menu). */
const LARGE_ICON_SUBMENU_ITEMS = new Set([
  "highlightCellsRules",
  "topBottomRules",
  "dataBar",
  "colorScalesList",
  "iconSetList",
  "cellType",
  "cellDropdowns",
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

export const HISTORY_LABELS: Record<string, string> = {
  'Designer.setFontWeight': 'Bold',
  'Designer.setFontStyle': 'Italic',
  'Designer.setUnderline': 'Underline',
  'Designer.mergeCenter': 'Merge Cells',
  'Designer.setFormatter': 'Format Cells',
  // TASK 157 item 8 (`.probe/t157/k87-undo-index.mjs`, 19.2.5 trial): the trial's list rows carry
  // ONE label for the whole Number group — Increase/Decrease Decimal rows read "Format Cells".
  'Designer.increaseDecimal': 'Format Cells',
  'Designer.decreaseDecimal': 'Format Cells',
  'Designer.setBorder': 'Borders',
  'Designer.setWordWrap': 'Wrap Text',
  'Designer.setHAlign': 'Alignment',
  'Designer.setIndent': 'Increase Indent',
  'Designer.formatAsTable': 'Format as Table',
  'Designer.addAndSetStyleByName': 'Cell Styles',
  tableToRange: 'Convert to Range',
  'gc.spread.contextMenu.insertRows': 'Insert Sheet Rows',
  'gc.spread.contextMenu.deleteRows': 'Delete Sheet Rows',
  'gc.spread.contextMenu.insertColumns': 'Insert Sheet Columns',
  'gc.spread.contextMenu.deleteColumns': 'Delete Sheet Columns',
  'Designer.hideRows': 'Hide Rows',
  editCell: 'Edit Cell',
};

/**
 * TASK 157 item 8 (`.probe/t157/k98-undo-final.mjs`, `k99-undo-distinct.mjs`, clicks dispatched on
 * the trial's row elements): the Undo/Redo list shows one row PER stack entry — newest entry on
 * top — labelled with the trial's own caption for that command (the whole Number group reads
 * "Format Cells"), and clicking the row at display depth d walks `d + 1` undo steps.
 */
export function historyLabels(entries: { cmd: string }[]): string[] {
  return entries.map((entry) => HISTORY_LABELS[entry.cmd] ?? entry.cmd);
}
export function historyUndoSteps(entries: unknown[], entryIndex: number): number {
  return entries.length - entryIndex; // display depth d = length-1-index -> d+1 steps
}

function HistoryListMenu({ menu }: { menu: RibbonMenuState }): React.ReactElement {
  const d = useDesigner();
  const undo = menu.command === "undoList";
  const entries = (undo ? d.getWorkbook().undoManager().getUndoStack() : d.getWorkbook().undoManager().getRedoStack()) as { cmd: string }[];
  const manager = d.getWorkbook().undoManager();
  /* Trial order + semantics (`.probe/t157/k98-undo-final.mjs`, `k99-undo-distinct.mjs`, clicks
   * dispatched straight on the row element, 19.2.5 trial): the newest entry is the TOP row and a
   * row shows ITS OWN command's label (the Number group — Percent/Comma/Increase/Decrease — all
   * read "Format Cells"); clicking the row at display depth d walks exactly `d + 1` undo steps
   * (top row: 1, bottom/oldest row: the whole stack). */
  const labelOf = (entry: { cmd: string }): string => HISTORY_LABELS[entry.cmd] ?? entry.cmd;
  const rows = entries.map((entry, index) => ({ entry, index, depth: historyUndoSteps(entries, index) - 1 })).reverse();
  return (
    <div className="gc-designer-ribbon-menu gc-designer-ribbon-menu-list" style={{ width: 102 }}>
      {rows.map(({ entry, depth }) => (
        <div
          key={`${depth}:${entry.cmd}`}
          className="gc-list-control-item gc-designer-list-content-item-focusable gc-designer-undo-list-item"
          role="menuitem"
          style={{ width: 92, height: 28, padding: "2px 5px", boxSizing: "border-box" }}
          aria-label={labelOf(entry)}
          onClick={() => {
            const steps = depth + 1;
            for (let i = 0; i < steps; i++) if (undo) manager.undo(); else manager.redo();
            d.openMenu = null;
            d.invalidate();
          }}
        >
          <div className="gc-list-control-item-text">{labelOf(entry)}</div>
        </div>
      ))}
    </div>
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
      shapeSize: { width: 132 },
      insertFormControlShape: { width: 200 },
      sparklineGallery: { width: 490 },
      // TASK 74: Chart Design gallery popups (outer rects measured on the trial,
      // `.probe/t74/measure29-official.json`: 200×232 / 235×510 / 915×308).
      quickLayout: { width: 200, maxHeight: 232 },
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
  const isFunctionGallery =
    menu.command === "moreFunctions" ||
    menu.command in functionGalleryCategories;
  if (isFunctionGallery)
    return <FunctionGalleryMenu command={menu.command} left={left} top={top} />;
  // TASK 157 item 8 (`.probe/t157/k41-undolist-labels.mjs`): the Undo/Redo list leaves open a
  // history list built from the workbook's undo manager (rows 92x28 at the leaf's left).
  if (menu.command === "undoList" || menu.command === "redoList")
    return (
      <div
        className="gc-designer-ribbon-menu-host"
        style={{ position: "absolute", left, top, zIndex: 30, width: 92 }}
      >
        <HistoryListMenu menu={menu} />
      </div>
    );
  const maxWidth = command?.dropdownMaxWidth ?? 500;
  const galleryWidth = gallery ? gallery.width : 0;
  const galleryHeight = gallery?.maxHeight;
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
      className={`gc-designer-root en gc-designer-ribbon-dropdown${isCombo ? " sd-combo-dropdown" : ""}${isGroupMenu ? " gc-designer-group-menu" : ""}${menu.command === "conditionFormat" ? " gc-designer-condition-menu" : ""}${menu.command === "cellEditors" ? " gc-designer-cell-editors-menu" : ""}${menu.command === "mergeCenter" ? " gc-designer-merge-menu" : ""}${menu.command === "border" ? " sd-border-menu" : ""}${menu.command === "orientation" ? " sd-orientation-menu" : ""}${menu.command === "sparklineGallery" ? " sparklineGallery-dropdown-container" : ""}${menu.command === "margins" ? " gc-designer-ribbon-margins" : ""}${isChartPreviewGallery(menu.command) ? " gc-designer-large-icon" : ""} gc-designer-dropdown-slide-in`}
      // TASK 113: the trial clamps the Format Table gallery to the space left under the
      // ribbon (see `galleryMaxHeightFor`) and scrolls inside when clamped. The fixed 512 px
      // cap from TASK 111 was a regression against the 0.5 % gate at 800 px height.
      style={{
        left,
        top,
        minWidth: explicitWidth && !isGallery ? explicitWidth : undefined,
        maxWidth: isGallery
          ? menu.command === "cellStyles"
            ? 644
            : 520
          : galleryWidth || maxWidth,
        maxHeight: isGallery
          ? menu.command === "formatTable2"
            ? formatTableMaxHeight
            : "none"
          : (insertGalleryMaxHeight ?? galleryHeight),
        overflowY: menu.command === "formatTable2" || insertGalleryMaxHeight ? "auto" : undefined,
        width: isGallery
          ? menu.command === "cellStyles"
            ? 644
            : 520
          : explicitWidth,
        zIndex: 10000,
      }}
      role="menu"
      aria-label={
        isChartPreviewGallery(menu.command)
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
        <PasteGalleryMenu node={node} />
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

/** Inline "Size" panel of the Shape Format tab (trial: Height/Width spinners,
 * lock-aspect checkbox, "Size" caption), applied live to the selected shapes. */
function ShapeSizeMenu(): React.ReactElement {
  const d = useDesigner();
  const sheet = d.getWorkbook().getActiveSheet();
  const selected = shapesOf(sheet)
    .all()
    .filter((shape) => shape.isSelected());
  const first = selected[0];
  const [height, setHeight] = useState(() =>
    String(Math.round(Number(first?.height() ?? 0))),
  );
  const [width, setWidth] = useState(() =>
    String(Math.round(Number(first?.width() ?? 0))),
  );
  const [lock, setLock] = useState(false);
  const ratio =
    first && Number(first.height()) > 0
      ? Number(first.width()) / Number(first.height())
      : 1;
  const apply = (key: "height" | "width", raw: string): void => {
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) return;
    for (const shape of selected) {
      if (key === "height") {
        shape.height(value);
        if (lock) shape.width(Math.max(1, Math.round(value * ratio)));
      } else {
        shape.width(value);
        if (lock) shape.height(Math.max(1, Math.round(value / ratio)));
      }
    }
    d.invalidate();
  };
  const field = (
    label: string,
    key: "height" | "width",
    value: string,
    set: (v: string) => void,
  ) => (
    <div
      className="gc-designer-ribbon-dropdown-item gc-shape-size-row"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "3px 8px",
      }}
    >
      <span style={{ width: 42 }}>{label}</span>
      <input
        className="gc-designer-text-input"
        type="number"
        min={1}
        value={value}
        style={{ width: 56 }}
        onChange={(event) => {
          set(event.target.value);
          apply(key, event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter")
            apply(key, (event.target as HTMLInputElement).value);
        }}
      />
    </div>
  );
  return (
    <div
      className="gc-shape-size-menu"
      role="group"
      aria-label={mt(d, "size", "Size")}
    >
      {field(mt(d, "height", "Height"), "height", height, setHeight)}
      {field(mt(d, "width", "Width"), "width", width, setWidth)}
      <div
        className="gc-shape-size-lock"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "3px 8px",
        }}
      >
        <input
          type="checkbox"
          checked={lock}
          onChange={(event) => setLock(event.target.checked)}
          aria-label={mt(d, "lockAspect", "Lock aspect ratio")}
        />
        <span>{mt(d, "lockAspect", "Lock aspect ratio")}</span>
      </div>
      <div
        className="gc-designer-ribbon-dropdown-group-title"
        style={{ textAlign: "center", padding: "2px 8px 6px" }}
      >
        {mt(d, "size", "Size")}
      </div>
    </div>
  );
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

/**
 * Formulas tab function galleries. The trial draws plain text rows (no icons)
 * and sizes the popup to the longest function name; the More Functions gallery
 * lists categories that fly out to their own function list. Choosing a function
 * opens the Function Arguments dialog instead of typing into the cell.
 */
/**
 * TASK 159: the More Functions flyout's category glyphs (`.probe/t159/w14-official-morefn.png`
 * measures an 18x18 slot per row: line chart / calipers / clock / cylinder / globe). Every path
 * here is our own drawing (clean-room), sized 18px to match the trial's rows.
 */
function categoryGlyph(category: string): React.ReactElement | null {
  const frame = { width: 18, height: 18, viewBox: '0 0 18 18', 'aria-hidden': true } as const;
  switch (category) {
    case 'Statistical':
      return (
        <svg {...frame}>
          <path d="M3 2.5v12h12.5" fill="none" stroke="#5a6f86" strokeWidth="1.2" />
          <path d="M4.5 12 7 8.5l2.5 2L14 4.5" fill="none" stroke="#c3372b" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Engineering':
      return (
        <svg {...frame}>
          <path d="M9 2.5 4.5 15M9 2.5 13.5 15" fill="none" stroke="#c3372b" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M6.4 10.2h5.2" fill="none" stroke="#c3372b" strokeWidth="1.1" />
          <circle cx="9" cy="3.1" r="1.5" fill="#3b5f8a" />
        </svg>
      );
    case 'Information':
      return (
        <svg {...frame}>
          <circle cx="9" cy="9" r="6.2" fill="#eef3fa" stroke="#2f6fb5" strokeWidth="1.4" />
          <path d="M9 5.6V9l2.4 1.7" fill="none" stroke="#2f6fb5" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'Database':
      return (
        <svg {...frame}>
          <path d="M4 4.6c0-1.2 2.2-2.1 5-2.1s5 .9 5 2.1v8.8c0 1.2-2.2 2.1-5 2.1s-5-.9-5-2.1z" fill="#dfeaf7" stroke="#2f6fb5" strokeWidth="1.2" />
          <path d="M4 7.9c0 1.2 2.2 2.1 5 2.1s5-.9 5-2.1M4 11.4c0 1.2 2.2 2.1 5 2.1s5-.9 5-2.1" fill="none" stroke="#2f6fb5" strokeWidth="1" />
        </svg>
      );
    case 'Web':
      return (
        <svg {...frame}>
          <circle cx="9" cy="9" r="6.2" fill="#e8f1fb" stroke="#2f6fb5" strokeWidth="1.3" />
          <path d="M9 2.8c-2.1 1.7-3.1 4-3.1 6.2S6.9 13.5 9 15.2c2.1-1.7 3.1-4 3.1-6.2S11.1 4.5 9 2.8zM3 9h12" fill="none" stroke="#2f6fb5" strokeWidth="1" />
        </svg>
      );
    default:
      return null;
  }
}

function FunctionGalleryMenu({
  command,
  left,
  top,
}: {
  command: string;
  left: number;
  top: number;
}): React.ReactElement | null {
  const d = useDesigner();
  const wrap = (
    children: React.ReactNode,
    label: string,
  ): React.ReactElement => (
    <div
      className="gc-designer-root en gc-designer-ribbon-dropdown gc-designer-function-menu sd-fit-content"
      style={{ left, top, zIndex: 10000 }}
      role="menu"
      aria-label={label}
    >
      {children}
    </div>
  );
  const [hovered, setHovered] = useState<string | null>(null);
  if (command === "moreFunctions") {
    return wrap(
      <div className="gc-designer-ribbon-menu-list" role="menu">
        {moreFunctionCategories.map((entry) => (
          <div
            key={entry.command}
            className="gc-designer-ribbon-list-item-container gc-list-control-hassubitem gc-designer-function-category gc-designer-list-content-item-focusable"
            role="menuitem"
            title={resource(d, entry.label)}
            aria-label={resource(d, entry.label)}
            data-command={`ribbon.${command}`}
            data-value={entry.category}
            onMouseEnter={() => setHovered(entry.category)}
            onMouseLeave={() =>
              setHovered((current) =>
                current === entry.category ? null : current,
              )
            }
          >
            <div className="gc-designer-ribbon-list-item-left">
              {/* TASK 159 (`.probe/t159/w14-official-morefn.png`): the trial draws an 18px glyph per
                *  category (line chart, calipers, clock, cylinder, globe). Our own SVGs, same size
                *  and meaning; the old "no glyph" reading (TASK 153) was a text-probe blind spot. */}
              <div className="gc-designer-ribbon-icon">{categoryGlyph(entry.category)}</div>
            </div>
            <div className="gc-designer-ribbon-list-item-center">
              <div className="gc-designer-ribbon-text">
                {resource(d, entry.label)}
              </div>
            </div>
            <div className="gc-designer-ribbon-list-item-arrow" />
            {hovered === entry.category ? (
              <div
                className="gc-designer-ribbon-dropdown gc-designer-submenu gc-designer-function-menu sd-fit-content"
                style={{ left: "calc(100% + 1px)", top: -5 }}
                role="menu"
                aria-label={resource(d, entry.label)}
                onMouseEnter={() => setHovered(entry.category)}
                onMouseLeave={() =>
                  setHovered((current) =>
                    current === entry.category ? null : current,
                  )
                }
              >
                <FunctionGalleryList
                  command={command}
                  category={entry.category}
                  flyout
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>,
      mt(d, "moreFunctions", "More Functions"),
    );
  }
  const category = functionGalleryCategories[command];
  if (!category) return null;
  return wrap(
    <FunctionGalleryList command={command} category={category} />,
    functionCategoryDisplay(d.resources, category),
  );
}

function FunctionGalleryList({
  command,
  category,
  flyout,
}: {
  command: string;
  category: string;
  flyout?: boolean;
}): React.ReactElement {
  const d = useDesigner();
  return (
    <div
      className={`gc-designer-ribbon-menu-list gc-designer-function-list${flyout ? " gc-designer-function-flyout-list" : ""}`}
      role="menu"
    >
      {ribbonFunctions(category).map((name) => (
        <div
          key={name}
          className="gc-designer-ribbon-list-item-container gc-designer-function-item gc-designer-list-content-item-focusable"
          role="menuitem"
          title={functionDisplayName(name)}
          aria-label={functionDisplayName(name)}
          data-command={`ribbon.${command}`}
          data-value={name}
          data-text={functionDisplayName(name)}
          onClick={() => {
            d.openMenu = null;
            d.openFunctionArguments(name);
            d.invalidate();
          }}
        >
          <div className="gc-designer-ribbon-list-item-center">
            <div className="gc-designer-ribbon-text">
              {functionDisplayName(name)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const functionCategoryCommands = new Set([
  "formulaFinancial",
  "logicalFormula",
  "formulaText",
  "formulaDateTime",
  "formulaLookupReference",
  "formulaMathTrig",
]);
function ListDropdownMenu({
  command,
}: {
  command: string;
}): React.ReactElement {
  const d = useDesigner();
  const item = commandOf(d, command);
  const state = d.getCommandState(command);
  const list = item?.dropdownList ?? [];
  return (
    <div className="gc-designer-ribbon-menu-list" role="menu">
      {list.map((entry, index) => {
        const value = String(entry.value ?? entry.text ?? "");
        const selected = String(state.value ?? "") === value;
        return (
          <div
            key={index}
            className={`gc-designer-ribbon-list-item-container gc-designer-combo-icon-item gc-designer-list-content-item-focusable${selected ? " gc-designer-ribbon-list-item-selected" : ""}`}
            role="menuitem"
            aria-label={resource(d, String(entry.text ?? value))}
            onClick={() => {
              d.openMenu = null;
              if (functionCategoryCommands.has(command))
                d.insertFunctionText(value);
              else if (command === "moreFunctions") d.showInsertFunction();
              else
                d.executeCommand(command, command, entry.value ?? entry.text);
              d.invalidate();
            }}
          >
            <div className="gc-designer-ribbon-list-item-left">
              <div
                className={`gc-designer-ribbon-icon ${entry.iconClass ?? ""}`}
              >
                {entry.iconClass ? (
                  <DesignerIcon className={entry.iconClass} />
                ) : null}
              </div>
            </div>
            <div className="gc-designer-ribbon-list-item-center">
              <div className="gc-designer-ribbon-text">
                {resource(d, String(entry.text ?? value))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Dropdown opened by the Shape Styles spinner: the full quick-style row (TASK 55). */
function ShapeStylesMoreMenu(): React.ReactElement {
  return (
    <div className="gc-designer-ribbon-menu-list sd-shape-styles-menu">
      <div className="sd-shape-styles-row">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <ShapeStyleTileControl key={n} name={`shapeStyle${n}`} />
        ))}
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
    <div className="gc-designer-ribbon-menu-list">
      {items.map((name) => (
        <MenuItem key={name} node={name} level={0} />
      ))}
    </div>
  );
}

/**
 * The Paste split-button gallery. Like the trial it is NOT a submenu tree:
 * bold section captions ("Paste" / "Paste Values" / "Other Paste Options")
 * each followed by a row of icon-only tiles (tooltip = command title),
 * a separator and a plain "Paste Special..." row.
 */
function PasteGalleryMenu({
  node,
}: {
  node?: ICommandGroup | string;
}): React.ReactElement {
  const d = useDesigner();
  const children = (
    typeof node === "object" && node
      ? [...(node.children ?? []), ...(node.commands ?? [])]
      : []
  ) as (ICommandGroup | string)[];
  const tile = (name: string, key: React.Key): React.ReactElement | null => {
    const cmd = commandOf(d, name);
    if (!cmd) return null;
    const state = d.getCommandState(name);
    if (state.visible === false) return null;
    const disabled = state.enabled === false;
    const title = commandTitle(d, cmd, name);
    return (
      <div
        key={key}
        className={`gc-designer-paste-tile${disabled ? " gc-designer-paste-tile-disabled" : ""}`}
        role="menuitem"
        title={title}
        aria-label={title}
        data-command={`menu.${name}`}
        onClick={(event) => {
          event.stopPropagation();
          if (disabled) return;
          d.executeCommand(name, name);
          d.openMenu = null;
          d.invalidate();
        }}
      >
        <div className={`gc-designer-ribbon-icon ${cmd.iconClass ?? ""}`}>
          {cmd.iconClass ? (
            <DesignerIcon className={cmd.iconClass} size={24} />
          ) : null}
        </div>
      </div>
    );
  };
  return (
    <div className="gc-designer-ribbon-menu-list gc-designer-paste-gallery">
      {children.map((child, index) => {
        if (
          child === "separator" ||
          (typeof child === "object" && child && child.type === "separator")
        )
          return (
            <div
              key={index}
              className="gc-designer-ribbon-separator-horizontal"
            />
          );
        if (typeof child === "object" && child.type === "group") {
          // The official default config models the Paste dropdown sections with
          // `command: { commandName: 'PasteGroup' }`; plain strings appear on the
          // conditional-formatting submenu groups. Accept both.
          const cmdProp = child.command as
            string | { commandName: string } | undefined;
          const groupName = String(
            (cmdProp && typeof cmdProp === "object"
              ? cmdProp.commandName
              : cmdProp) ?? "",
          );
          const groupCmd = commandOf(d, groupName);
          const title = groupCmd
            ? commandTitle(d, groupCmd, groupName)
            : groupName;
          const items = (child.children ?? []) as (ICommandGroup | string)[];
          return (
            <div key={index} className="gc-designer-paste-section">
              <div className="gc-designer-paste-section-title">{title}</div>
              <div className="gc-designer-paste-tile-row">
                {items.map((item, i) => tile(String(item), i))}
              </div>
            </div>
          );
        }
        return <MenuItem key={index} node={child} level={0} />;
      })}
    </div>
  );
}

/**
 * Page Setup "Margins" gallery. TASK 160 (`.probe/t160` re-probe, both sides): the trial
 * paints the WHOLE card list — thumbnails, preset names, the six-value grids and the two
 * separator rules — into ONE canvas spread-template row (260x255, three 85 px cards), so
 * the gallery carries no DOM text except the "Custom Margins..." row; the old DOM rows were
 * the "visually equal, DOM-text probes differ" gap recorded by TASK 158.
 * Measured law (light/dark): page frame x 19..56, y rel 13..68, 1 px #666666, white interior;
 * blue margin rules #81BEFC at round(inches x 11.43) px inside the frame edges; the ACTIVE
 * preset carries a selection box x 9..65, y 12..68, fill #ebebeb (dark #383838) + #969696
 * border; hover paints a full-card band #f5f5f5 (dark #3d3d3d); canvas separators #d1d1d1
 * (dark #666666) at y 84 and 169; name at x 75 (11 px semibold #242424, dark #ffffff), value
 * grid columns x 75/125/171/221 with baselines rel 32/47/62 (15 px pitch).
 */
export const MARGIN_CANVAS_W = 260;
export const MARGIN_CANVAS_H = 255;
export const MARGIN_CARD_H = 85;

/** The trial's card law: rule offsets inside the page frame, centi-inch -> CSS px. */
export function marginCardGeometry(values: { top: number; bottom: number; left: number; right: number; header?: number; footer?: number }): {
  x0: number; x1: number; y0: number; y1: number; left: number; right: number; top: number; bottom: number;
} {
  const x0 = 19, x1 = 56, y0 = 13, y1 = 68;
  const px = (centiInch: number): number => Math.round((centiInch / 100) * 11.43);
  return { x0, x1, y0, y1, left: x0 + px(values.left), right: x1 - px(values.right), top: y0 + px(values.top), bottom: y1 - px(values.bottom) };
}

type MarginPalette = { bg: string; hover: string; selFill: string; selLine: string; sep: string; frame: string; page: string; ink: string; rule: string };

export function paintMarginsCards(
  canvas: HTMLCanvasElement,
  presets: Array<{ name: string; values: { top: number; bottom: number; left: number; right: number; header: number; footer: number } }>,
  labels: string[][][],
  activeIndex: number,
  hoveredIndex: number,
  dark: boolean,
): void {
  const pal: MarginPalette = dark
    ? { bg: '#292929', hover: '#3d3d3d', selFill: '#383838', selLine: '#969696', sep: '#666666', frame: '#666666', page: '#ffffff', ink: '#ffffff', rule: '#81befc' }
    : { bg: '#ffffff', hover: '#f5f5f5', selFill: '#ebebeb', selLine: '#969696', sep: '#d1d1d1', frame: '#666666', page: '#ffffff', ink: '#242424', rule: '#81befc' };
  const height = presets.length * MARGIN_CARD_H;
  paintCanvas(canvas, (ctx) => {
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, MARGIN_CANVAS_W, height);
    presets.forEach((preset, index) => {
      const top = index * MARGIN_CARD_H;
      if (hoveredIndex === index) {
        ctx.fillStyle = pal.hover;
        ctx.fillRect(0, top, MARGIN_CANVAS_W, MARGIN_CARD_H);
      }
      if (activeIndex === index) {
        ctx.fillStyle = pal.selFill;
        ctx.fillRect(9, top + 12, 57, 57);
        ctx.fillStyle = pal.selLine;
        ctx.fillRect(9, top + 12, 57, 1);
        ctx.fillRect(9, top + 68, 57, 1);
        ctx.fillRect(9, top + 12, 1, 57);
        ctx.fillRect(65, top + 12, 1, 57);
      }
      const g = marginCardGeometry(preset.values);
      ctx.fillStyle = pal.page;
      ctx.fillRect(g.x0, top + g.y0, g.x1 - g.x0 + 1, g.y1 - g.y0 + 1);
      ctx.fillStyle = pal.frame;
      ctx.fillRect(g.x0, top + g.y0, g.x1 - g.x0 + 1, 1);
      ctx.fillRect(g.x0, top + g.y1, g.x1 - g.x0 + 1, 1);
      ctx.fillRect(g.x0, top + g.y0, 1, g.y1 - g.y0 + 1);
      ctx.fillRect(g.x1, top + g.y0, 1, g.y1 - g.y0 + 1);
      ctx.fillStyle = pal.rule;
      ctx.fillRect(g.left, top + g.y0 + 1, 1, g.y1 - g.y0 - 1);
      ctx.fillRect(g.right, top + g.y0 + 1, 1, g.y1 - g.y0 - 1);
      ctx.fillRect(g.x0 + 1, top + g.top, g.x1 - g.x0 - 1, 1);
      ctx.fillRect(g.x0 + 1, top + g.bottom, g.x1 - g.x0 - 1, 1);
      if (/Custom/.test(preset.name)) {
        /* The trial's Custom card: a 5-point star outline drawn on the page centre
           (measured: 14x16 px, centre rel (38, 36.5)) — our own star path. */
        ctx.strokeStyle = pal.frame;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let point = 0; point < 10; point++) {
          const angle = -Math.PI / 2 + (point * Math.PI) / 5;
          const radius = point % 2 === 0 ? 8 : 3.4;
          const x = 38 + Math.cos(angle) * radius;
          const y = top + 36.5 + Math.sin(angle) * radius;
          if (point === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = pal.ink;
      ctx.font = '600 11px Calibri, Carlito, sans-serif';
      ctx.fillText(preset.name, 75, top + 14);
      ctx.font = '11px Calibri, Carlito, sans-serif';
      const rows = labels[index] ?? [];
      rows.forEach((pair, rowIndex) => {
        const baseline = top + 32 + rowIndex * 15;
        ctx.fillText(pair[0], 75, baseline);
        ctx.fillText(pair[1], 125, baseline);
        ctx.fillText(pair[2], 171, baseline);
        ctx.fillText(pair[3], 221, baseline);
      });
    });
    ctx.fillStyle = pal.sep;
    for (let line = 1; line < presets.length; line++) ctx.fillRect(0, line * MARGIN_CARD_H - 1, MARGIN_CANVAS_W, 1);
  });
}

export function MarginsMenu(): React.ReactElement {
  const d = useDesigner();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hovered, setHovered] = useState(-1);
  const sheet = d.getWorkbook().getActiveSheet() as never;
  const presetName = currentMarginPreset(sheet);
  const presets = (["Normal", "Wide", "Narrow"] as const).map((name) => ({
    name,
    command: name,
    values: MARGIN_PRESETS[name],
  }));
  /* TASK 160 (`.probe/t160` trial probe): when the sheet's margins match no preset the trial
   * appends a 4th "Custom Margins" card (canvas 260x340) — the star-icon page, the sheet's own
   * values, and the selection box (it IS the active state). Clicking it closes the menu and
   * changes nothing (measured: margins unchanged, no dialog). The trial's NaN value spellings
   * after a partial `margin({left})` set are a trial data quirk, not copied. */
  const customValues = presetName === "Custom" ? printInfoInternals(printInfoOf(sheet))._marginEffective() as { top: number; bottom: number; left: number; right: number; header: number; footer: number } : null;
  const cards = customValues
    ? [...presets, { name: "Custom Margins", command: "", values: customValues }]
    : presets;
  const activeIndex = cards.findIndex((card) => card.name === (presetName === "Custom" ? "Custom Margins" : presetName));
  const canvasHeight = cards.length * MARGIN_CARD_H;
  const inch = (value: number): string => `${(Number(value) / 100).toString()}"`;
  const run = (preset: string): void => {
    if (preset) d.executeCommand("marginSelector", "marginSelector", preset);
    d.openMenu = null;
    d.invalidate();
  };
  const cardAt = (event: React.MouseEvent): number => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const index = Math.floor((event.clientY - rect.top) / MARGIN_CARD_H);
    return index >= 0 && index < cards.length ? index : -1;
  };
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dark = !!canvas.closest('[data-theme="dark"]');
    const labelRows = cards.map((card) => [
      [mt(d, "top", "Top:"), inch(card.values.top), mt(d, "bottom", "Bottom:"), inch(card.values.bottom)],
      [mt(d, "left", "Left:"), inch(card.values.left), mt(d, "right", "Right:"), inch(card.values.right)],
      [mt(d, "header", "Header:"), inch(card.values.header), mt(d, "footer", "Footer:"), inch(card.values.footer)],
    ]);
    paintMarginsCards(canvas, cards, labelRows, activeIndex, hovered, dark);
  });
  return (
    /* TASK 160 (`.probe/t160` geometry, both sides): trial stack inside the 270x302 popup is
     * canvas 260x255 + 1 px gap + 3 px separator + 1 px gap + 30 px Custom Margins row. The
     * shared menu-list CSS carries a 2 px block padding; zero it for this gallery so the
     * popup's own 5/7 px insets produce the trial's exact 302 px height. */
    <div className="gc-designer-ribbon-menu-list sd-margins-menu sd-margins-gallery" role="menu" style={{ padding: 0 }}>
      {/* Trial scaffolding (probed live): the cards live in a spread-template container whose
          canvas sits in a TABLE/TR/TD row; DOM-text probes of the gallery therefore see no
          preset captions on EITHER side. */}
      <div className="gc-designer-component-spread-template-container gc-designer-list-content-item-focusable gc">
        <table style={{ borderCollapse: "collapse", borderSpacing: 0, lineHeight: 0 }}>
          <tbody>
            <tr>
              <td style={{ padding: 0 }}>
                <canvas
                  ref={canvasRef}
                  className="gc-designer-margins-canvas"
                  data-w={MARGIN_CANVAS_W}
                  data-h={canvasHeight}
                  style={{ width: MARGIN_CANVAS_W, height: canvasHeight, display: "block" }}
                  onMouseMove={(event) => setHovered(cardAt(event))}
                  onMouseLeave={() => setHovered(-1)}
                  onClick={(event) => {
                    event.stopPropagation();
                    const index = cardAt(event);
                    if (index >= 0) run(cards[index].command);
                  }}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="gc-designer-ribbon-separator-horizontal" />
      <div
        className="gc-designer-ribbon-list-item-container gc-designer-combo-icon-item gc-designer-list-content-item-focusable"
        role="menuitem"
        data-command="menu.customMargins"
        onClick={(event) => {
          event.stopPropagation();
          d.executeCommand("customMargins", "customMargins");
          d.openMenu = null;
          d.invalidate();
        }}
      >
        <div className="gc-designer-ribbon-list-item-center">
          <div className="gc-designer-ribbon-text">
            {resource(d, "${res.ribbon.commands.customMargins}") ||
              "Custom Margins..."}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Page Setup "Size" gallery (trial layout): checkbox column, paper display
 * name and the physical size on a second line; the list scrolls inside the
 * fixed-height menu.
 */
function PaperSizeMenu(): React.ReactElement {
  const d = useDesigner();
  const current = currentPaperName(d.getWorkbook().getActiveSheet() as never);
  return (
    <div className="gc-designer-ribbon-menu-list sd-paper-menu" role="menu">
      {PAPER_ITEMS.map((item) => {
        // Task 55 pair check: like the trial, a fresh sheet (default kind, never chosen from
        // this menu) shows all boxes empty; a check appears only after an explicit selection.
        const selected =
          item.text === current && (item.text !== "Letter" || d._paperTouched);
        // TASK 69: the trial's Size menu shows a proportional page outline per paper, not a checkbox.
        const dims = item.size.match(/([\d.]+)\u2033?\u00d7([\d.]+)/);
        let wIn = dims ? Number.parseFloat(dims[1]) : 8.5;
        let hIn = dims ? Number.parseFloat(dims[2]) : 11;
        // TASK 153 (DPR3 crop pair): the trial draws Tabloid and A3 landscape (long side horizontal).
        if (item.text === "Tabloid" || item.text === "A3") [wIn, hIn] = [hIn, wIn];
        // TASK 153: fit the outline into the 24x40 box on BOTH axes (the old k=36/max overflowed
        // the width and clipped every page into a horizontal band).
        const k = Math.min(21 / wIn, 36 / hIn);
        const paperName = localizedText(
          d.resources,
          item.text,
          "ribbon.papers",
        );
        return (
          <div
            key={item.text}
            className={`sd-paper-item${selected ? " gc-designer-ribbon-list-item-selected" : ""}`}
            role="menuitem"
            aria-label={`${paperName} ${item.size}`}
            title={`${paperName} ${item.size}`}
            data-command={`menu.paperKind.${item.text}`}
            onClick={(event) => {
              event.stopPropagation();
              d.executeCommand(
                "paperKindSelector",
                "paperKindSelector",
                item.text,
              );
              d.openMenu = null;
              d.invalidate();
            }}
          >
            <span className="sd-paper-check">
              <svg
                className="sd-paper-page"
                width="24"
                height="40"
                viewBox="0 0 24 40"
                role="presentation"
              >
                <rect
                  x={(24 - wIn * k) / 2}
                  y={(40 - hIn * k) / 2}
                  width={wIn * k}
                  height={hIn * k}
                  fill="#ffffff"
                  stroke="#8a8a8a"
                  strokeWidth={1.8}
                />
              </svg>
            </span>
            <span className="sd-paper-text">
              <span className="sd-paper-name">{paperName}</span>
              <span className="sd-paper-size">{item.size}</span>
            </span>
            <span
              className="gc-designer-ribbon-list-item-container sd-gallery-hit"
              aria-hidden="true"
            >
              {paperName}
            </span>
          </div>
        );
      })}
    </div>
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

function MenuList({
  node,
  command,
  level,
  textOnly = false,
}: {
  node?: ICommandGroup | string;
  command?: ICommand;
  level: number;
  textOnly?: boolean;
}): React.ReactElement {
  const items =
    typeof node === "object" && node
      ? [...(node.children ?? []), ...(node.commands ?? [])]
      : (command?.subCommands ?? []);
  if (items.length) {
    return (
      <div
        className={`gc-designer-ribbon-menu-list${textOnly ? " sd-no-icons" : ""}`}
      >
        {items.map((child, index) => (
          <MenuItem key={`${level}-${index}`} node={child} level={level} />
        ))}
      </div>
    );
  }
  return <div className="gc-designer-ribbon-menu-list" />;
}

/* TASK 153: glyphs that belong ONLY to the dropdown rows (measured on the trial's Home-tab
 * dropdowns), not to any ribbon button — keyed by command name. */
export const MENU_ONLY_ICON: Record<string, string> = {
  clearAll: "ribbon-button-clear-all-menu",
  clearFormat: "ribbon-button-clear-format-menu",
  customSortEditing: "ribbon-button-custom-sort-menu",
  find: "ribbon-button-find-menu",
  replace: "ribbon-button-find-menu",
  goto: "ribbon-button-goto-menu",
  angleCounterclockwise: "ribbon-button-angle-ccw-menu",
  angleClockwise: "ribbon-button-angle-cw-menu",
  verticalText: "ribbon-button-vertical-text-menu",
  rotateTextUp: "ribbon-button-rotate-text-up-menu",
  rotateTextDown: "ribbon-button-rotate-text-down-menu",
  formatCellAlignment: "ribbon-button-format-cell-alignment-menu",
  // Cell Editors ▸ Cell Type / Cell Dropdowns rows (the trial paints a glyph on each row).
  ribbonButtonButtonCellType: "menu-celltype-button",
  checkboxCellType: "menu-celltype-checkbox",
  comboBoxCellType: "menu-celltype-combobox",
  fileUploadCellType: "menu-celltype-fileupload",
  hyperlinkCellType: "menu-celltype-hyperlink",
  rangeTemplateCellType: "menu-celltype-rangetemplate",
  dataObjectCellType: "menu-celltype-dataobject",
  diagonalCellType: "menu-celltype-diagonal",
  checkboxListCellType: "menu-celltype-checkboxlist",
  radioListCellType: "menu-celltype-radiolist",
  buttonListCellType: "menu-celltype-buttonlist",
  clearCellType: "menu-celltype-clear",
  calculatorCellType: "menu-celldropdown-calculator",
  colorPickerCellType: "menu-celldropdown-colorpicker",
  dateTimePickerCellType: "menu-celldropdown-datetimepicker",
  listCellType: "menu-celldropdown-list",
  monthPickerCellType: "menu-celldropdown-monthpicker",
  sliderCellType: "menu-celldropdown-slider",
  timePickerCellType: "menu-celldropdown-timepicker",
  workflowList: "menu-celldropdown-workflowlist",
  multiColumnPicker: "menu-celldropdown-multicolumn",
  clearCellDropdown: "menu-celldropdown-clear",
};

function MenuItem({
  node,
  level,
}: {
  node: ICommandGroup | string;
  level: number;
}): React.ReactElement | null {
  const d = useDesigner();
  const [openSub, setOpenSub] = useState(false);
  if (typeof node === "object" && node.type === "separator")
    return <div className="gc-designer-ribbon-separator-horizontal" />;
  if (typeof node === "string" && node === "separator")
    return <div className="gc-designer-ribbon-separator-horizontal" />;
  const name =
    typeof node === "string"
      ? node
      : typeof node.command === "string"
        ? node.command
        : undefined;
  if (
    typeof node === "object" &&
    node.command &&
    typeof node.command === "object"
  ) {
    const title = resource(
      d,
      node.command.title ?? node.command.commandName ?? "",
    );
    return <div className="gc-designer-ribbon-menu-group-title">{title}</div>;
  }
  if (typeof node === "object" && !name && (node.children || node.commands)) {
    return (
      <>
        {(
          (node.children ?? node.commands ?? []) as (ICommandGroup | string)[]
        ).map((c, i) => (
          <MenuItem key={i} node={c} level={level} />
        ))}
      </>
    );
  }
  if (!name) return null;
  const command = commandOf(d, name);
  const state = d.getCommandState(name);
  if (state.visible === false) return null;
  const title = commandTitle(d, command, name);
  const text =
    command?.text && !command.text.startsWith("=")
      ? commandText(d, command) || commandTitle(d, command, name)
      : commandTitle(d, command, name);
  // Radio-style rows (Calculation Options): the trial shows a green check only on the selected one.
  const isRadioRow =
    name === "calculationOptionAutomatic" ||
    name === "calculationOptionPartial" ||
    name === "calculationOptionManual";
  const iconClass = isRadioRow
    ? state.checked
      ? "context-check-green"
      : undefined
    : MENU_ONLY_ICON[name] ?? command?.iconClass;
  const children =
    typeof node === "object"
      ? (node.children ?? node.commands)
      : (command?.subCommands as never);
  const isColorItem = command?.type === "colorPicker";
  const hasChildren =
    (!!children && (children as never[]).length > 0) || isColorItem;
  /* TASK 116 (measured on the trial's Insert ▸ Table / PivotTable flyouts): the row is a split
   * control — icon+label half RUNS the command, the small triangle is decoration (sub-menu
   * trigger only when the command actually has children). `dropdownArrow` marks those rows that
   * show the trial's triangle without owning a submenu (insertTableFromDataTable,
   * insertPivotTableFromDataTable): clicking them must execute the command. */
  const isSub = hasChildren || command?.dropdownArrow === true;
  // Trial (TASK 55): every item that opens a submenu shows the right-pointing arrow,
  // including "Clear Rules". Tall rows (and the 32px icon column) are only used by the
  // category entries of the Conditional Formatting menu.
  const largeSub = isSub && LARGE_ICON_SUBMENU_ITEMS.has(name);
  const disabled = state.enabled === false;
  // TASK 55 pass 2: a submenu that would overflow the viewport opens to the LEFT of its row
  // instead (the trial keeps every flyout fully visible on screen).
  const flipSubmenuIntoView = (el: HTMLDivElement | null): void => {
    if (!el) return;
    const box = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    if (box.right > vw - 2)
      el.style.left = `calc(100% + 1px - ${Math.ceil(box.right - vw + 6)}px)`;
  };
  return (
    <div
      className={`gc-designer-ribbon-list-item-container${largeSub ? " gc-designer-ribbon-list-item-large" : ""}${name === "orientationPortrait" || name === "orientationLandscape" ? " sd-orientation-item" : ""} gc-designer-list-content-item-focusable${state.checked ? " gc-designer-ribbon-list-item-selected" : ""}${disabled ? " gc-designer-ribbon-list-item-disabled" : ""}`}
      role="menuitem"
      title={title}
      aria-label={title}
      data-command={`menu.${name}`}
      onMouseEnter={() => {
        if (hasChildren) setOpenSub(true);
      }}
      onMouseLeave={() => {
        if (hasChildren) setOpenSub(false);
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (disabled) return;
        if (hasChildren) {
          setOpenSub(!openSub);
          return;
        }
        if (name === "formatTableListContent") {
          d.openMenu = { ...d.openMenu!, command: "formatTable2" };
          d.invalidate();
          return;
        }
        if (name === "cellStylesListContent") {
          d.openMenu = { ...d.openMenu!, command: "cellStyles" };
          d.invalidate();
          return;
        }
        d.executeCommand(name, name);
        d.openMenu = null;
        d.invalidate();
      }}
    >
      <div className="gc-designer-ribbon-list-item-left">
        <div className={`gc-designer-ribbon-icon ${iconClass ?? ""}`}>
          {iconClass ? (
            <DesignerIcon className={iconClass} size={largeSub ? 24 : 16} />
          ) : (
            <span className="gc-designer-menu-spacer" />
          )}
        </div>
      </div>
      <div className="gc-designer-ribbon-list-item-center">
        <div className="gc-designer-ribbon-text">{text}</div>
      </div>
      {isSub && <div className="gc-designer-ribbon-list-item-arrow" />}
      {isSub &&
        openSub &&
        !isColorItem &&
        children &&
        (children as never[]).length > 0 && (
          <div
            className={`gc-designer-ribbon-dropdown gc-designer-submenu${name === "clearRules" ? " sd-clear-sub" : ""}`}
            ref={flipSubmenuIntoView}
            style={{
              left: "calc(100% + 1px)",
              top: 0,
              ...(submenuWidths[name]
                ? { width: submenuWidths[name], maxWidth: submenuWidths[name] }
                : {}),
            }}
            role="menu"
          >
            {["dataBar", "colorScalesList", "iconSetList"].includes(name) ? (
              <ConditionalFormattingFlyout command={name} />
            ) : (
              (children as (ICommandGroup | string)[]).map((c, i) => (
                <MenuItem key={i} node={c} level={level + 1} />
              ))
            )}
          </div>
        )}
      {isColorItem && openSub && (
        <div
          className="gc-designer-ribbon-dropdown gc-designer-submenu"
          style={{ left: "calc(100% + 1px)", top: -4 }}
          role="menu"
        >
          <ColorMenu command={name} />
        </div>
      )}
    </div>
  );
}

function ComboMenu({ command }: { command: string }): React.ReactElement {
  const d = useDesigner();
  const item = commandOf(d, command);
  const state = d.getCommandState(command);
  // TASK 74: the Sparkline Weight list lives with the tab behaviour (the trial
  // keeps it out of the command map too — gallery18-official.json shows
  // sparklineWeight with dropdownList null).
  const list: IListGroupItemData[] = (
    (command === "sparklineWeight"
      ? sparklineWeightItems
      : item?.dropdownList) ??
    (command === "ribbonNumberFormat" ? formatList : [])
  ).map((entry) =>
    entry.text == null
      ? entry
      : {
          ...entry,
          text: resolveText(
            localizedText(d.resources, entry.text, "dialogs"),
            d.resources,
          ),
        },
  );
  // TASK 153: the trial's Fit-to-Page dropdowns (fitPageWidth/fitPageTall) are plain text
  // lists (DOM rows `gc-list-control-item`, 30px pitch, no icon column, popup 83.4x310),
  // not combo-icon rows (ours were 83.4x330 with an empty 16px icon slot indenting the text).
  const simple =
    command === "fontFamily" ||
    command === "fontSize" ||
    command === "fitPageWidth" ||
    command === "fitPageTall";
  const isCalculation = command === "calculationOptionsPanel";
  if (simple) {
    return (
      <div className="gc-designer-ribbon-menu-list">
        {list.map((entry, index) => {
          const value = entry.value ?? entry.text;
          const selected =
            String(state.value ?? "") === String(value) ||
            String(state.value ?? "") === String(entry.text);
          return (
            <div
              key={index}
              className={`gc-designer-combo-simple-item${selected ? " gc-designer-ribbon-list-item-selected" : ""}`}
              role="option"
              aria-selected={selected}
              onClick={() => {
                d.executeCommand(command, command, value);
                d.openMenu = null;
                d.invalidate();
              }}
            >
              {resource(d, String(entry.text ?? value))}
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div className="gc-designer-ribbon-menu-list">
      {list.map((entry, index) => {
        const value = entry.value ?? entry.text;
        const selected =
          String(state.value ?? "") === String(value) ||
          String(state.value ?? "") === String(entry.text) ||
          (command === "ribbonNumberFormat" &&
            String(state.text ?? "") === String(entry.text));
        return (
          <div
            key={index}
            className={`gc-designer-ribbon-list-item-container gc-designer-combo-icon-item gc-designer-list-content-item-focusable${selected ? " gc-designer-ribbon-list-item-selected" : ""}`}
            role="menuitem"
            onClick={() => {
              d.executeCommand(command, command, value);
              d.openMenu = null;
              d.invalidate();
            }}
          >
            <div className="gc-designer-ribbon-list-item-left">
              <div
                className={`gc-designer-ribbon-icon ${entry.iconClass ?? ""}`}
              >
                {entry.iconClass ? (
                  <DesignerIcon className={entry.iconClass} />
                ) : isCalculation && selected ? (
                  <DesignerIcon className="context-check-green" />
                ) : (
                  <span className="gc-designer-menu-spacer" />
                )}
              </div>
            </div>
            <div className="gc-designer-ribbon-list-item-center">
              <div className="gc-designer-ribbon-text">
                {resource(d, String(entry.text ?? value))}
              </div>
            </div>
          </div>
        );
      })}
      {command === "ribbonNumberFormat" && (
        <>
          <div className="gc-designer-ribbon-separator-horizontal" />
          <div
            className="gc-designer-ribbon-list-item-container gc-designer-combo-icon-item gc-designer-list-content-item-focusable"
            role="menuitem"
            onClick={() => {
              d.openMenu = null;
              d.showFormatCells("number");
            }}
          >
            <div className="gc-designer-ribbon-list-item-left">
              <div className="gc-designer-ribbon-icon" />
            </div>
            <div className="gc-designer-ribbon-list-item-center">
              <div className="gc-designer-ribbon-text">
                {resource(d, "${res.ribbon.home.moreNumberFormat}") ||
                  "More Number Formats..."}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * TASK 107 (fill / font colour taken from the ribbon): the trial's colour gallery is the
 * workbook theme grid — the ten theme colours (Background 1, Text 1, Background 2, Text 2,
 * Accent 1..6) followed by five tint/shade rows of the same ten columns — then the ten
 * standard colours, and the two footer buttons "No Color" and "More Colors...".
 * Measured in the trial (`.probe/t107`): 70 swatches of 18x18 in a 230x266 popup, every
 * swatch carries its name as the accessible label ("Accent 1", "Accent 1 80", "#C00000"),
 * and the cell style it writes keeps the theme NAME: picking "Accent 1 80" stores
 * `{"backColor":"Accent 1 80"}` while the accessor resolves it to `#ddebf7`. "No Color"
 * stores `{"backColor":null}`. Our gallery used a 50-swatch ramp table with no labels,
 * a "No Fill" footer that stored 'transparent' and no "More Colors..." at all.
 */
function ColorMenu({ command }: { command: string }): React.ReactElement {
  const d = useDesigner();
  const apply = (value: unknown): void => {
    d.executeCommand(command, command, value);
    d.openMenu = null;
    d.invalidate();
  };
  const moreColors = (): void => {
    d.openMenu = null;
    d.invalidate();
    d.showDialog(
      "tabColorDialog",
      { red: "", green: "", blue: "", current: "#FFFFFF" },
      (data: Record<string, unknown>) => {
        if (
          ["red", "green", "blue"].every(
            (key) => data[key] === "" || data[key] === undefined,
          )
        ) {
          apply(null);
          return;
        }
        const hex = ["red", "green", "blue"]
          .map((key) =>
            Math.max(0, Math.min(255, Number(data[key]) || 0))
              .toString(16)
              .padStart(2, "0"),
          )
          .join("");
        apply(`#${hex}`.toUpperCase());
      },
    );
  };
  const bases = themeColorBases(d.getWorkbook().getActiveSheet() as unknown);
  const rows = themeColorTints.map((tints, rowIndex) =>
    tints.map((tint, column) => {
      const label =
        rowIndex === 0
          ? themeColorNames[column]
          : `${themeColorNames[column]} ${tint}`;
      return { label, color: themeSwatchColor(bases, column, tint) };
    }),
  );
  return (
    <div className="gc-designer-color-menu gc-designer-color-picker">
      <div className="gc-designer-color-picker-group">
        <div className="gc-designer-color-menu-title gc-designer-color-picker-group-name">
          {mt(d, "themeColors", "Theme Colors")}
        </div>
        {/* One grid, ten columns: the trial's tint rows sit on a 22px pitch (18px swatch + 4px gap). */}
        <div className="gc-designer-color-grid gc-designer-color-picker-row">
          {rows.flat().map((cell) => (
            <div
              key={cell.label}
              role="menuitem"
              tabIndex={-1}
              aria-label={cell.label}
              title={cell.label}
              className="gc-designer-color-cell gc-designer-color-picker-color"
              style={{ background: cell.color }}
              onClick={() => apply(cell.label)}
            />
          ))}
        </div>
      </div>
      <div className="gc-designer-color-picker-group">
        <div className="gc-designer-color-menu-title gc-designer-color-picker-group-name">
          {mt(d, "standardColors", "Standard Colors")}
        </div>
        <div className="gc-designer-color-grid gc-designer-color-picker-row">
          {standardColors.map((color) => {
            const label = color.toUpperCase();
            return (
              <div
                key={label}
                role="menuitem"
                tabIndex={-1}
                aria-label={label}
                title={label}
                className="gc-designer-color-cell gc-designer-color-picker-color"
                style={{ background: color }}
                onClick={() => apply(label)}
              />
            );
          })}
        </div>
      </div>
      <div className="gc-designer-color-menu-footer-row">
        {command === "focusCellColor" ? null : (
          <div
            role="menuitem"
            tabIndex={0}
            aria-label={mt(d, "noColor", "No Color")}
            className="gc-tab-no-color"
            onClick={() => apply(null)}
          >
            <span className="gc-tab-no-color-icon" aria-hidden="true" />
            <span>{mt(d, "noColor", "No Color")}</span>
          </div>
        )}
        <div
          role="menuitem"
          tabIndex={0}
          aria-label={mt(d, "moreColors", "More Colors...")}
          className="gc-tab-more-colors"
          onClick={moreColors}
        >
          <svg
            className="gc-tab-more-colors-icon"
            viewBox="0 0 14 14"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="7" fill="#ffca00" />
            <circle cx="2.5" cy="3.2" r="0.8" fill="#b5ba84" />
            <circle cx="3.3" cy="4.2" r="0.8" fill="#bbbb7d" />
            <circle cx="5" cy="2.8" r="1.2" fill="#3a81ca" />
            <circle cx="8.8" cy="2.9" r="1.25" fill="#4abb72" />
            <circle cx="9.6" cy="4" r="0.9" fill="#c1d05e" />
            <circle cx="2.9" cy="5.9" r="1.25" fill="#fa7947" />
          </svg>
          <span>{mt(d, "moreColors", "More Colors...")}</span>
        </div>
      </div>
    </div>
  );
}

const tableThemes = Array.from({ length: 60 }, (_, index) =>
  index < 21
    ? `light${index + 1}`
    : index < 49
      ? `medium${index - 20}`
      : `dark${index - 48}`,
);

function TableGallery(): React.ReactElement {
  const d = useDesigner();
  // TASK 65: custom table styles created by the New Table Style dialog get their own
  // "Custom" section above Light, exactly like the trial's gallery.
  const customs = customTableThemeTiles(d);
  const sections = [
    ...(customs.length ? [{ title: "Custom", themes: [] as string[] }] : []),
    { title: "Light", themes: tableThemes.slice(0, 21) },
    { title: "Medium", themes: tableThemes.slice(21, 49) },
    { title: "Dark", themes: tableThemes.slice(49) },
  ];
  return (
    <div className="gc-designer-gallery gc-designer-table-gallery">
      {sections.map((section) => (
        <div
          key={section.title}
          className="gc-designer-gallery-section gc-designer-table-section"
        >
          <div className="gc-designer-gallery-title">
            {mt(d, section.title.toLowerCase(), section.title)}
          </div>
          <div className="gc-designer-gallery-grid">
            {section.title === "Custom" &&
              customs.map((tile) => (
                <CustomTableThemeTile
                  key={tile.name}
                  name={tile.name}
                  preview={tile.theme}
                />
              ))}
            {section.themes.map((theme) => (
              <TableThemeTile key={theme} theme={theme} />
            ))}
          </div>
        </div>
      ))}
      <div
        className="gc-designer-gallery-footer"
        onClick={() => {
          d.openMenu = null;
          d.invalidate();
          d.showNewTableStyleDialog();
        }}
      >
        <DesignerIcon
          className="ribbon-button-new-table-style-element"
          size={16}
        />{" "}
        <span>
          {resource(d, "${res.ribbon.home.newTableStyle}") ||
            "New Table Style..."}
        </span>
      </div>
    </div>
  );
}
/** One custom-theme tile: the theme drawn by the dialog's own preview painter. */
function CustomTableThemeTile({
  name,
  preview,
}: {
  name: string;
  preview: PreviewTheme;
}): React.ReactElement {
  const d = useDesigner();
  return (
    <div
      className="gc-list-control-item gc-designer-list-content-item-focusable gc-designer-gallery-tile gc-designer-table-tile gc-designer-custom-table-tile"
      role="menuitemradio"
      title={name}
      data-value={name}
      onClick={() => {
        d.executeCommand(
          "formatTableListContent",
          "formatTableListContent",
          name,
        );
        d.openMenu = null;
        d.invalidate();
      }}
    >
      <TablePreview theme={preview} width={59} height={44} />
    </div>
  );
}
function TableThemeTile({ theme }: { theme: string }): React.ReactElement {
  const d = useDesigner();
  // TASK 111: the trial's tile tooltips are the display-cased theme names ('Light1' ... 'Dark11')
  // while the stored/applied theme id stays lower-case (matching the serialized table `style`).
  const display = theme.charAt(0).toUpperCase() + theme.slice(1);
  // TASK 55: the trial previews mini tables whose rows carry hairline "text" dashes; variants
  // every third style additionally band the columns (own drawing, no copied artwork).
  const n = Number(/(\d+)$/.exec(theme)?.[1] ?? "0");
  const solidHeader = !theme.startsWith("light");
  const classes = `gc-designer-table-preview ${theme}${solidHeader ? " sd-solid-header" : ""}${n % 3 === 1 ? " sd-col-bands" : ""}`;
  return (
    <div
      /* TASK 156 item 4 (`.probe/t156/dbg-tt.mjs`, official DOM): the trial's style-gallery tiles
       * are focusable `gc-list-control-item gc-designer-list-content-item-focusable` rows with
       * role=menuitemradio; our own tile classes keep the measured look (sizes re-pinned in
       * styles.css so the shared list-item rule cannot shrink them). */
      className="gc-list-control-item gc-designer-list-content-item-focusable gc-designer-gallery-tile gc-designer-table-tile"
      role="menuitemradio"
      title={display}
      data-value={theme}
      onClick={() => {
        d.executeCommand(
          "formatTableListContent",
          "formatTableListContent",
          theme,
        );
        d.openMenu = null;
        d.invalidate();
      }}
    >
      <div className={classes} data-theme={theme}>
        <div className="gc-designer-table-preview-header" />
        <div className="gc-designer-table-preview-row" />
        <div className="gc-designer-table-preview-row alt" />
        <div className="gc-designer-table-preview-row" />
        <div className="gc-designer-table-preview-row alt" />
        <div className="gc-designer-table-preview-row" />
      </div>
    </div>
  );
}

/** Gallery icons for the cell-type tiles: every glyph is drawn by hand (SVG shapes), per the
 *  clean-room rules. Positions/sizes follow the official layout (16px icon left, label right). */
function CellTypeIcon({ name }: { name: string }): React.ReactElement {
  const stroke = { stroke: "#5b5b5b", strokeWidth: 1, fill: "none" } as const;
  let body: React.ReactNode;
  switch (name) {
    case "Color":
      body = (
        <g>
          <rect x={1} y={1} width={6} height={6} fill="#e03b3b" />
          <rect x={8} y={1} width={6} height={6} fill="#2e9e3f" />
          <rect x={1} y={8} width={6} height={6} fill="#2f5fc4" />
          <rect x={8} y={8} width={6} height={6} fill="#e6b422" />
        </g>
      );
      break;
    case "DateTime":
      body = (
        <g>
          <rect x={1.5} y={2.5} width={10} height={11} {...stroke} />
          <path d="M1.5 5.5h10" {...stroke} />
          <path d="M4 1v3M9 1v3" {...stroke} />
          <rect x={3.5} y={7.5} width={2} height={2} fill="#5b5b5b" />
          <rect x={7} y={7.5} width={2} height={2} fill="#5b5b5b" />
          <circle cx={12.5} cy={12.5} r={3} {...stroke} fill="#ffffff" />
          <path d="M12.5 11v1.5h1.2" {...stroke} />
        </g>
      );
      break;
    case "DateRange":
      body = (
        <g>
          <rect x={2.5} y={1.5} width={11} height={10} {...stroke} />
          <path d="M2.5 4.5h11" {...stroke} />
          <path d="M5 0.5v3M11 0.5v3" {...stroke} />
          <path
            d="M2 14h10M2 14l2-1.5M2 14l2 1.5M12 14l-2-1.5M12 14l-2 1.5"
            {...stroke}
          />
        </g>
      );
      break;
    case "Time":
      body = (
        <g>
          <circle cx={8} cy={8} r={6.5} {...stroke} />
          <path d="M8 4.5V8l2.8 1.8" {...stroke} />
        </g>
      );
      break;
    case "Calculator":
      body = (
        <g>
          <rect x={3} y={1.5} width={10} height={13} rx={1.5} {...stroke} />
          <rect
            x={4.8}
            y={3.3}
            width={6.4}
            height={2.6}
            fill="#c9d7ea"
            stroke="#5b5b5b"
            strokeWidth={0.6}
          />
          <g fill="#5b5b5b">
            <rect x={5} y={7.6} width={1.8} height={1.8} />
            <rect x={8} y={7.6} width={1.8} height={1.8} />
            <rect x={11} y={7.6} width={1.2} height={5.4} />
            <rect x={5} y={10.4} width={1.8} height={1.8} />
            <rect x={8} y={10.4} width={1.8} height={1.8} />
            <rect x={5} y={13.2} width={4.8} height={1.2} />
          </g>
        </g>
      );
      break;
    case "Month":
      body = (
        <g>
          <rect x={1.5} y={2.5} width={13} height={12} {...stroke} />
          <path d="M1.5 5.5h13" {...stroke} />
          <path d="M4.5 1v3M11.5 1v3" {...stroke} />
          <g fill="#5b5b5b">
            <rect x={3.5} y={7.2} width={1.6} height={1.6} />
            <rect x={7.2} y={7.2} width={1.6} height={1.6} />
            <rect x={10.9} y={7.2} width={1.6} height={1.6} />
            <rect x={3.5} y={10.6} width={1.6} height={1.6} />
            <rect x={7.2} y={10.6} width={1.6} height={1.6} />
          </g>
        </g>
      );
      break;
    case "Slider":
      body = (
        <g>
          <path d="M1.5 8h13" {...stroke} />
          <rect x={1.5} y={2} width={2} height={12} {...stroke} />
          <circle
            cx={6}
            cy={8}
            r={3}
            fill="#4a86e8"
            stroke="#3567b2"
            strokeWidth={1}
          />
        </g>
      );
      break;
    case "NumberRange":
      body = (
        <g>
          <path d="M1.5 8h13" {...stroke} />
          <circle
            cx={5}
            cy={8}
            r={2.6}
            fill="#4a86e8"
            stroke="#3567b2"
            strokeWidth={1}
          />
          <circle
            cx={11}
            cy={8}
            r={2.6}
            fill="#4a86e8"
            stroke="#3567b2"
            strokeWidth={1}
          />
          <path d="M5 8h6" stroke="#3567b2" strokeWidth={1.6} />
        </g>
      );
      break;
    case "OKCancel":
      body = (
        <g>
          <path
            d="M1.5 8l2.5 2.8L8.5 4"
            stroke="#2e9e3f"
            strokeWidth={1.8}
            fill="none"
          />
          <path
            d="M9.5 6.5l5 5M14.5 6.5l-5 5"
            stroke="#c0392b"
            strokeWidth={1.6}
            fill="none"
          />
        </g>
      );
      break;
    case "Clear":
      body = (
        <g>
          <path d="M4 13.5L1 10.5 8.5 3l5 5-6.5 6.5H14" {...stroke} />
          <path d="M6 5.5l5 5" {...stroke} />
        </g>
      );
      break;
    default:
      body = <circle cx={8} cy={8} r={6} {...stroke} />;
  }
  return (
    <svg
      className="gc-designer-cell-type-icon"
      viewBox="0 0 16 16"
      width={16}
      height={16}
      aria-hidden="true"
    >
      {body}
    </svg>
  );
}

function CellStylesGallery(): React.ReactElement {
  const d = useDesigner();
  const custom = customCellStyles(d);
  const apply = (value: string): void => {
    d.executeCommand("cellStylesListContent", "cellStylesListContent", value);
    d.openMenu = null;
    d.invalidate();
  };
  /** TASK 87: built-in style/group captions (the payload names stay English data). */
  const cs = (en: string): string =>
    localizedText(d.resources, en, "ribbon.cellStyles");
  return (
    <div className="gc-designer-gallery gc-designer-cell-styles-gallery gc-designer-list">
      {custom.length > 0 && (
        <div key="Custom" className="gc-designer-gallery-section">
          <div className="gc-designer-gallery-title">
            {mt(d, "custom", "Custom")}
          </div>
          <div className="gc-designer-cell-style-grid gc-designer-cell-style-grid-6">
            {custom.map((style) => (
              <div
                key={style.name}
                className="gc-designer-cell-style-tile"
                title={cs(style.name)}
                data-value={style.name}
                onClick={() => apply(style.name)}
              >
                <div
                  className="gc-designer-cell-style-preview"
                  style={{
                    background: style.backColor ?? "#ffffff",
                    color: style.foreColor ?? "#000000",
                    font: style.font ?? undefined,
                  }}
                >
                  {style.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {cellStyleGroups.map((group) => (
        <div key={group.name} className="gc-designer-gallery-section">
          <div className="gc-designer-gallery-title">{cs(group.name)}</div>
          <div
            className={`gc-designer-cell-style-grid gc-designer-cell-style-grid-${group.columns}`}
          >
            {group.styles.map((style) => {
              const value = (style.style ?? {}) as Record<string, unknown>;
              const payload = String(
                (style as { value?: string }).value ?? style.name,
              );
              const previewCss = (
                style as { previewCss?: Record<string, string> }
              ).previewCss;
              const plain = !!(style as { plain?: boolean }).plain;
              const textStyle: React.CSSProperties = {
                background:
                  (value.backColor as string | undefined) ?? "#ffffff",
                color: (value.foreColor as string | undefined) ?? "#000000",
                fontWeight:
                  (value.fontWeight as string | undefined) ?? "normal",
                fontStyle: (value.fontStyle as string | undefined) ?? "normal",
                textDecoration:
                  (value.textDecoration as string | undefined) ?? "none",
                fontSize: value.fontSize ? String(value.fontSize) : undefined,
                fontFamily: value.fontFamily
                  ? `${String(value.fontFamily)}, 'Segoe UI', sans-serif`
                  : undefined,
                ...(previewCss ?? {}),
              };
              return (
                <div
                  key={style.name}
                  className={`gc-list-control-item gc-cell-style-symbol gc-designer-list-content-item-focusable gc-designer-cell-style-tile${["Title", "Heading 1"].includes(style.name) ? " gc-cell-style-symbol-tall" : ""}${style.kind === "cellType" ? " gc-designer-cell-type-tile" : ""}`}
                  title={cs(style.display ?? style.name)}
                  data-value={payload}
                  onClick={() => apply(payload)}
                >
                  {style.kind === "cellType" ? (
                    <span className="gc-designer-cell-type-row">
                      <CellTypeIcon name={style.name} />
                      <span className="gc-designer-cell-type-label">
                        {cs(style.name)}
                      </span>
                    </span>
                  ) : (
                    <div
                      className={`gc-designer-cell-style-preview${plain || previewCss ? " sd-style-plain" : ""}`}
                      style={textStyle}
                    >
                      {style.preview ? cs(style.preview) : "Aa"}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div
        className="gc-designer-gallery-footer"
        onClick={() => {
          d.openMenu = null;
          d.invalidate();
          d.showNewCellStyleDialog();
        }}
      >
        <DesignerIcon className="gallery-new-cell-style" size={16} />
        <span>
          {resource(d, "${res.ribbon.home.newCellStyle}") ||
            "New Cell Style..."}
        </span>
      </div>
      <div
        className="gc-designer-gallery-footer"
        onClick={() => {
          d.openMenu = null;
          d.invalidate();
          d.showManageCellStatesDialog();
        }}
      >
        <DesignerIcon className="gallery-manage-cell-states" size={16} />
        <span>{mt(d, "manageCellStates", "Manage Cell States")}</span>
      </div>
    </div>
  );
}

/* --- Conditional Formatting gallery flyouts (TASK 55) ----------------------------------
 * The trial opens Data Bars / Color Scales / Icon Sets as small tile galleries (colored
 * previews instead of text rows) with the group captions, a separator and "More Rules...".
 * Every preview is our own SVG geometry; captions follow the public command contract. */

const dataBarColors: Array<[string, string, string]> = [
  // [name, solid, gradient-inner] — Blue, Green, Red, Orange, Light Blue, Purple.
  ["Blue", "#3579c9", "#9dc3e6"],
  ["Green", "#45ba6f", "#a1dcb6"],
  ["Red", "#e03b3b", "#f0a0a0"],
  ["Orange", "#f79646", "#fcd3b0"],
  ["Light Blue", "#6ea6e0", "#c0d9f2"],
  ["Purple", "#7030a0", "#c4a3dd"],
];

const colorScalePairs: Array<[string, string[]]> = [
  ["colorScaleGyr", ["#45ba6f", "#ffca00", "#e03b3b"]],
  ["colorScaleRyg", ["#e03b3b", "#ffca00", "#45ba6f"]],
  ["colorScaleGwr", ["#45ba6f", "#ffffff", "#e03b3b"]],
  ["colorScaleRwg", ["#e03b3b", "#ffffff", "#45ba6f"]],
  ["colorScaleBwr", ["#3579c9", "#ffffff", "#e03b3b"]],
  ["colorScaleRwb", ["#e03b3b", "#ffffff", "#3579c9"]],
  ["colorScaleWr", ["#ffffff", "#e03b3b"]],
  ["colorScaleRw", ["#e03b3b", "#ffffff"]],
  ["colorScaleGw", ["#45ba6f", "#ffffff"]],
  ["colorScaleWg", ["#ffffff", "#45ba6f"]],
  ["colorScaleGy", ["#45ba6f", "#ffca00"]],
  ["colorScaleYg", ["#ffca00", "#45ba6f"]],
];

/** Mini icon-set previews: 3-5 tiny marks in a row, all hand-drawn (never copied artwork).
 *  TASK 153 (DPR3 crop of the trial's Icon Sets flyout): the preview palette follows the
 *  measured trial tones — sage green #76a797, gold #eac282, deep red #d86344, muted blue
 *  #4d82b8 (the ribbon icon BUTTONS keep their brighter palette; only the menu previews
 *  are measured against the gallery). */
const ICONSET_TONE = {
  green: '#76a797',
  gold: '#eac282',
  red: '#d86344',
  blue: '#4d82b8',
  gray: '#767676',
};
function IconSetPreview({ id }: { id: string }): React.ReactElement {
  // Official directions per index (TASK 55 pass-2, black-box zoom): 3 arrows = up/right/down,
  // 4 = up/up-right/down-right/down, 5 = up/up-right/right/down-right/down.
  const DIRS: Record<number, Array<"u" | "r" | "d" | "ur" | "dr">> = {
    3: ["u", "r", "d"],
    4: ["u", "ur", "dr", "d"],
    5: ["u", "ur", "r", "dr", "d"],
  };
  const arrow = (
    x: number,
    color: string,
    dir: "u" | "r" | "d" | "ur" | "dr",
  ): React.ReactElement => {
    const d =
      dir === "u"
        ? `M${x} 10.5V2.5m-2.4 2.6L${x} 1.2l2.4 3.9`
        : dir === "d"
          ? `M${x} 1.5v8m-2.4-2.6L${x} 10.8l2.4-3.9`
          : dir === "r"
            ? `M${x - 4} 6h8m-2.6-2.4L${x + 4.2} 6l-3.8 2.4`
            : dir === "ur"
              ? `M${x - 3} 9L${x + 3} 3m0 0h-3m3 0v3`
              : `M${x - 3} 3l6 6m0 0v-3m0 3h-3`;
    return (
      <path
        key={x}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };
  const dot = (x: number, color: string, rim = false): React.ReactElement => (
    <circle
      key={x}
      cx={x}
      cy={6}
      r={3.6}
      fill={color}
      stroke={rim ? "#595959" : "none"}
      strokeWidth={1}
    />
  );
  const bar = (x: number, w: number, color: string): React.ReactElement => (
    <rect key={x} x={x} y={8.5 - w} width={4} height={w + 2.5} fill={color} />
  );
  let body: React.ReactNode = null;
  if (id.includes("Arrows")) {
    const colored = id.includes("Colored");
    const n = id.includes("Five") ? 5 : id.includes("Four") ? 4 : 3;
    // Official: greens at the top, golds in the middle, deep red last; grays are one dark grey.
    const cols = colored
      ? n === 3
        ? [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red]
        : n === 4
          ? [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.gold, ICONSET_TONE.red]
          : [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.gold, ICONSET_TONE.gold, ICONSET_TONE.red]
      : Array(n).fill(ICONSET_TONE.gray);
    body = <>{DIRS[n].map((dir, i) => arrow((n === 5 ? 4 : 6) + i * 10, cols[i], dir))}</>;
  } else if (id === "iconSet3Triangles") {
    // Official coloured triangles: green up-triangle, gold bar, red down-triangle.
    body = (
      <>
        <path d="M4 9.5L8.5 2.5 13 9.5z" fill={ICONSET_TONE.green} />
        <rect x={21} y={5} width={11} height={2.8} fill={ICONSET_TONE.gold} />
        <path d="M39 2.5l4.5 7 4.5-7z" fill={ICONSET_TONE.red} />
      </>
    );
  } else if (id.includes("TrafficLights") || id === "iconSetFourRedToBlack") {
    const four = id.includes("Four");
    const rimmed = id.includes("Rimmed");
    const cols =
      id === "iconSetFourRedToBlack"
        ? [ICONSET_TONE.red, "#f4a9a0", "#a6a6a6", "#404040"]
        : [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red, "#404040"];
    body = (
      <>
        {Array.from({ length: four ? 4 : 3 }, (_, i) =>
          dot(7 + i * 10, cols[i], rimmed),
        )}
      </>
    );
  } else if (id === "iconSetThreeSigns") {
    // Official "signs": green circle, gold triangle, red diamond.
    body = (
      <>
        <circle cx={7} cy={6} r={3.6} fill={ICONSET_TONE.green} />
        <path d="M22 9.5l4.5-7 4.5 7z" fill={ICONSET_TONE.gold} />
        <path d="M44 2.4l4 3.6-4 3.6-4-3.6z" fill={ICONSET_TONE.red} />
      </>
    );
  } else if (id.includes("Symbols")) {
    const circled = id.includes("Circled");
    // Official order: green check, gold exclamation, red cross.
    body = (
      <>
        {[ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red].map((c, i) => (
          <g key={c}>
            {circled && (
              <circle cx={8 + i * 12} cy={6} r={4.8} fill={c} stroke="none" />
            )}
            {i === 0 ? (
              <path
                d={`M${5 + i * 12} 6l2 2.4 3.4-4.4`}
                fill="none"
                stroke={circled ? "#ffffff" : c}
                strokeWidth={1.6}
              />
            ) : i === 1 ? (
              <>
                <rect
                  x={7 + i * 12}
                  y={2.4}
                  width={1.9}
                  height={5}
                  fill={circled ? "#ffffff" : c}
                />
                <rect
                  x={7 + i * 12}
                  y={8.6}
                  width={1.9}
                  height={1.9}
                  fill={circled ? "#ffffff" : c}
                />
              </>
            ) : (
              <path
                d={`M${5.5 + i * 12} 3.5l5 5m0-5l-5 5`}
                stroke={circled ? "#ffffff" : c}
                strokeWidth={1.6}
                fill="none"
              />
            )}
          </g>
        ))}
      </>
    );
  } else if (id === "iconSetThreeFlags") {
    body = (
      <>
        {[ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red].map((c, i) => (
          <g key={c}>
            <path d={`M${6 + i * 12} 11.5V1.5`} stroke="#595959" strokeWidth={1.4} />
            <path d={`M${6 + i * 12} 2l7.5 2.2-7.5 2.2z`} fill={c} />
          </g>
        ))}
      </>
    );
  } else if (id === "iconSetThreeStars") {
    // Official: gold-filled, half-gold, outline-only stars, evenly spaced and NOT overlapping.
    const star = (cx: number, cy: number, r: number): string => {
      const pts: string[] = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        const rr = k % 2 ? r * 0.44 : r;
        pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`);
      }
      return `M${pts.join('L')}Z`;
    };
    body = (
      <>
        {[
          [ICONSET_TONE.gold, "#b58900"],
          ["#f2ddb0", "#b58900"],
          ["#ffffff", "#b58900"],
        ].map(([f, s], i) => (
          <path key={i} d={star(8 + i * 11.5, 6.4, 5)} fill={f} stroke={s} strokeWidth={0.9} />
        ))}
      </>
    );
  } else if (id.includes("Ratings")) {
    const n = id.includes("Four") ? 4 : 5;
    body = (
      <>
        {Array.from({ length: n }, (_, i) =>
          bar(
            3 + i * 9,
            i * 1.5 + 1.5,
            i === 0 ? "#a6a6a6" : i === 1 ? "#9db98f" : ICONSET_TONE.blue,
          ),
        )}
      </>
    );
  } else if (id === "iconSetFiveQuarters") {
    // Official: grey-rim pies going full dark -> empty (our own arc geometry).
    const wedge = (cx: number, frac: number): React.ReactNode => {
      if (frac <= 0) return null;
      if (frac >= 1)
        return <circle key={cx} cx={cx} cy={6} r={3.6} fill="#404040" />;
      const ang = frac * Math.PI * 2 - Math.PI / 2;
      const ex = cx + 3.6 * Math.cos(ang);
      const ey = 6 + 3.6 * Math.sin(ang);
      return (
        <path
          key={cx}
          d={`M${cx} 6V2.4A3.6 3.6 0 ${frac > 0.5 ? 1 : 0} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}Z`}
          fill="#404040"
        />
      );
    };
    body = (
      <>
        {[1, 0.75, 0.5, 0.25, 0].map((frac, i) => (
          <g key={i}>
            <circle
              cx={6 + i * 10}
              cy={6}
              r={3.6}
              fill="#ffffff"
              stroke="#595959"
              strokeWidth={0.9}
            />
            {wedge(6 + i * 10, frac)}
          </g>
        ))}
      </>
    );
  } else if (id === "iconSetFiveBoxes") {
    body = (
      <>
        {Array.from({ length: 5 }, (_, i) => (
          <rect
            key={i}
            x={2 + i * 9}
            y={2}
            width={8}
            height={8}
            fill={i < 3 ? ICONSET_TONE.blue : i === 3 ? "#dfe6ee" : "#f4f6f8"}
            stroke="#8f8f8f"
            strokeWidth={1}
          />
        ))}
      </>
    );
  }
  return (
    <svg
      className="sd-cf-iconset-preview"
      viewBox="0 0 55 13"
      width={100}
      height={22}
      aria-hidden="true"
    >
      {body}
    </svg>
  );
}

export function ConditionalFormattingFlyout({
  command,
}: {
  command: string;
}): React.ReactElement {
  const d = useDesigner();
  const run = (name: string): void => {
    d.executeCommand(name, name);
    d.openMenu = null;
    d.invalidate();
  };
  const tile = (
    name: string,
    key: React.Key,
    preview: React.ReactNode,
    command = name,
  ): React.ReactElement => (
    <div
      key={key}
      className="sd-cf-tile"
      role="menuitem"
      aria-label={name}
      title={name}
      data-command={`menu.${command}`}
      onClick={(event) => {
        event.stopPropagation();
        run(command);
      }}
    >
      {preview}
    </div>
  );
  const more = (name: string): React.ReactElement => (
    <div
      className="sd-cf-more gc-designer-ribbon-list-item-container gc-designer-list-content-item-focusable"
      role="menuitem"
      aria-label={resource(d, `\${res.ribbon.home.${name}}`) || "More Rules..."}
      title={resource(d, `\${res.ribbon.home.${name}}`) || "More Rules..."}
      data-command={`menu.${name}`}
      onClick={(event) => {
        event.stopPropagation();
        run(name);
      }}
    >
      {resource(d, `\${res.ribbon.home.${name}}`) || "More Rules..."}
    </div>
  );
  if (command === "dataBar") {
    const section = (
      title: string,
      kind: "gradientFill" | "solidFill",
    ): React.ReactElement => (
      <div className="sd-cf-section" key={kind}>
        <div className="gc-designer-ribbon-menu-group-title">
          {resource(d, `\${res.ribbon.home.${kind}}`) || title}
        </div>
        <div className="sd-cf-tile-row sd-cf-databar-row">
          {dataBarColors.map(([label, solid, grad]) => {
            // Trial tile (TASK 153 DPR3 crop): a GREY-framed 4x3 mini table whose left column
            // holds one bar per row, each bar a DIFFERENT length (a real data-bar staircase), the
            // Gradient Fill bars fading to white at their right end; the white grid rules are
            // painted over the bars and a short grey value dash sits in the middle column.
            const widths = [11.5, 6.5, 9.5, 8];
            const preview = (
              <svg
                className="sd-cf-preview"
                viewBox="0 0 24 24"
                width={24}
                height={24}
                aria-hidden="true"
              >
                {kind === "gradientFill" && (
                  <defs>
                    <linearGradient
                      id={`sd-db-${label}`}
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor={solid} />
                      <stop offset="55%" stopColor={grad} />
                      <stop offset="100%" stopColor="#ffffff" />
                    </linearGradient>
                  </defs>
                )}
                <rect
                  x={0.7}
                  y={0.7}
                  width={22.6}
                  height={22.6}
                  fill="#ffffff"
                  stroke="#595959"
                  strokeWidth={1.4}
                />
                {[0, 1, 2, 3].map((r) => (
                  <rect
                    key={r}
                    x={1.8}
                    y={1.9 + r * 5.6}
                    width={widths[r]}
                    height={4.1}
                    fill={
                      kind === "gradientFill" ? `url(#sd-db-${label})` : solid
                    }
                  />
                ))}
                <path
                  d="M0.7 6.3h22.6M0.7 11.9h22.6M0.7 17.5h22.6M14.5 0.7v22.6M19.3 0.7v22.6"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={1.5}
                />
                {[0, 1, 2, 3].map((r) => (
                  <rect
                    key={r}
                    x={15.5}
                    y={2.6 + r * 5.6}
                    width={2.6}
                    height={1.3}
                    fill="#8a8a8a"
                  />
                ))}
              </svg>
            );
            return tile(
              `${label} Data Bar`,
              label,
              preview,
              // TASK 156 item 7 (`.probe/t157/sweepH.mjs`): the trial applies the data bar at once
              // (`ruleType 12`, color `blue` for the first tile); the accessible name follows the
              // trial (`Blue Data Bar`) while the command is our `applyDataBar` action.
              `${kind === 'gradientFill' ? 'gradientFill' : 'solidFill'}${label.replace(/ /g, '')}DataBar`,
            );
          })}
        </div>
      </div>
    );
    return (
      <div className="sd-cf-flyout sd-cf-databar">
        {section("Gradient Fill", "gradientFill")}
        {section("Solid Fill", "solidFill")}
        <div className="gc-designer-ribbon-separator-horizontal" />
        {more("moreDataBarRules")}
      </div>
    );
  }
  if (command === "colorScalesList") {
    // Trial tile: mini cell table (blue-grey border, 4 rows; left column painted with the scale
    // top-to-bottom, fourth row white, grey value dashes right) — our own drawing (TASK 55).
    return (
      <div className="sd-cf-flyout sd-cf-colorscales">
        <div className="gc-designer-ribbon-menu-group-title">
          {resource(d, "${res.ribbon.home.colorScalesList2}") || "Color Scales"}
        </div>
        <div className="sd-cf-tile-grid">
          {colorScalePairs.map(([name, colors], i) => {
            const p = (h: string): number[] =>
              [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
            const lerp = (a: string, b: string, t: number): string =>
              `#${p(a)
                .map((v, k) => Math.round(v + (p(b)[k] - v) * t))
                .map((v) => v.toString(16).padStart(2, "0"))
                .join("")}`;
            /* Trial preview (TASK 153 DPR3 crop): the FOUR rows are the scale sampled at
             * 0 / 1⁄3 / 2⁄3 / 1 and blended 45% toward white — a smooth tint running down the
             * painted column, not three flat bars with an empty last row. */
            const at = (t: number): string => {
              const last = colors.length - 1;
              const seg = Math.min(last, Math.floor(t * last));
              return lerp(colors[seg], colors[seg + 1] ?? colors[seg], t * last - seg);
            };
            const rows = [0, 1 / 3, 2 / 3, 1].map((t) =>
              lerp(at(t), "#ffffff", 0.45),
            );
            return tile(
              name,
              i,
              <svg
                className="sd-cf-preview"
                width={24}
                height={24}
                viewBox="0 0 24 24"
                aria-hidden="true"
                style={{ display: "block" }}
              >
                <rect
                  x={0.7}
                  y={0.7}
                  width={22.6}
                  height={22.6}
                  fill="#ffffff"
                  stroke="#595959"
                  strokeWidth={1.4}
                />
                {rows.map((c, r) => (
                  <rect
                    key={r}
                    x={1.3}
                    y={1.3 + r * 5.4}
                    width={13.2}
                    height={5.4}
                    fill={c}
                  />
                ))}
                <path
                  d="M0.7 6.7h22.6M0.7 12.1h22.6M0.7 17.5h22.6M14.5 0.7v22.6M19.3 0.7v22.6"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={1.5}
                />
                {[0, 1, 2, 3].map((r) => (
                  <rect
                    key={r}
                    x={15.5}
                    y={2.4 + r * 5.4}
                    width={2.6}
                    height={1.3}
                    fill="#8a8a8a"
                  />
                ))}
              </svg>,
            );
          })}
        </div>
        <div className="gc-designer-ribbon-separator-horizontal" />
        {more("moreColorScaleRules")}
      </div>
    );
  }
  const groups: Array<[string, string[]]> = [
    [
      "Directional",
      [
        "iconSetThreeArrowsColored",
        "iconSetThreeArrowsGray",
        "iconSet3Triangles",
        "iconSetFourArrowsGray",
        "iconSetFourArrowsColored",
        "iconSetFiveArrowsGray",
        "iconSetFiveArrowsColored",
      ],
    ],
    [
      "Shapes",
      [
        "iconSetThreeTrafficLightsUnRimmed",
        "iconSetThreeTrafficLightsRimmed",
        "iconSetThreeSigns",
        "iconSetFourTrafficLights",
        "iconSetFourRedToBlack",
      ],
    ],
    [
      "Indicators",
      [
        "iconSetThreeSymbolsCircled",
        "iconSetThreeSymbolsUnCircled",
        "iconSetThreeFlags",
      ],
    ],
    [
      "Ratings",
      [
        "iconSetThreeStars",
        "iconSetFourRatings",
        "iconSetFiveQuarters",
        "iconSetFiveRatings",
        "iconSetFiveBoxes",
      ],
    ],
  ];
  return (
    <div className="sd-cf-flyout sd-cf-iconsets">
      {groups.map(([title, ids]) => (
        <div className="sd-cf-section" key={title}>
          <div className="gc-designer-ribbon-menu-group-title">
            {resource(
              d,
              `\${res.ribbon.home.${title[0].toLowerCase()}${title.slice(1)}}`,
            ) || title}
          </div>
          <div className="sd-cf-tile-row sd-cf-iconset-row">
            {ids.map((id, i) => tile(id, i, <IconSetPreview id={id} />))}
          </div>
        </div>
      ))}
      <div className="gc-designer-ribbon-separator-horizontal" />
      {more("moreIconSetRules")}
    </div>
  );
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
