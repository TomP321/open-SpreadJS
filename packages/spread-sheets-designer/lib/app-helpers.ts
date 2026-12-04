/**
 * Shared helpers and small view-model types for the designer shell components
 * (ribbon, menus, panels, context menu). Extracted from `app.tsx` unchanged;
 * every UI module resolves `Designer` to the structural `DesignerApi` so no
 * component module imports the class file.
 */
import { useCallback, useSyncExternalStore } from 'react';
import { useDesigner } from './store.ts';
import type { DesignerApi as Designer } from './designer-api.ts';
import type { ICommand, IRibbonPanel } from './types.ts';
import type { GCRoot } from './core-internals.ts';
import { resolveRibbon } from './config.ts';
import { resolveText } from './resolve.ts';
import { hasActiveFormulaSparkline, hasActiveSparkline, hasActiveTable, hasSelectedChart, hasSelectedObject } from './contextual-actions.ts';

/**
 * Host detection for the Designer's own keyboard chords (TASK 107, measured on the trial with
 * `navigator.platform = 'MacIntel'`): the trial maps the command modifier to the platform — a
 * Mac fires its ribbon chords with Cmd only (Ctrl+B is ignored there), Windows/Linux with Ctrl
 * only (Cmd+B is ignored there).
 */
export function isMacHost(): boolean {
  const nav = (typeof navigator === 'undefined' ? undefined : navigator) as (Navigator & { userAgentData?: { platform?: string } }) | undefined;
  if (!nav) return false;
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform ?? nav.platform ?? '') || /Macintosh|Mac OS X/.test(nav.userAgent ?? '');
}

/** The chord modifier the trial uses on this platform: Cmd on a Mac, Ctrl elsewhere. */
export function commandModifier(event: { ctrlKey?: boolean; metaKey?: boolean }): boolean {
  return isMacHost() ? !!event.metaKey && !event.ctrlKey : !!event.ctrlKey && !event.metaKey;
}

/**
 * The Designer shell's global keyboard chords (TASK 90 B/I/U, TASK 107 F/H and F9,
 * TASK 111 Cmd+1/Ctrl+1 for Format Cells). Handles the event and returns true when a
 * chord fired. Our own dialog/palette inputs keep the keystroke, like the trial.
 */
export function designerKeyChord(designer: Designer, event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null;
  if (target?.closest?.('.gc-designer-dialog, .gc-designer-modal, .gc-designer-modeless, .gc-designer-sheet-dialog, .gc-designer-message-box, .gc-command-palette')) return false;
  if (designer.saveFileDialog && target?.closest?.('[role="dialog"], [role="listbox"]')) return false;
  const control = commandModifier(event);
  if (control && !event.shiftKey && !event.altKey && (event.key === 'f' || event.key === 'F')) {
    event.preventDefault();
    designer.openFind('find');
    return true;
  }
  // TASK 107 measured Cmd+H opening Replace on a Mac-simulated page; TASK 112 measured the
  // Windows trial inert; TASK 143 re-measured the Mac build fresh (chord probes `meta-h`/
  // `ctrl-h` in `.probe/t143/keys.mjs`, `?platform=mac`): the official answers Cmd+F with the
  // combined Find and Replace dialog and is silent on Cmd+H on BOTH platforms — the chord is
  // gone (Cmd+F above covers search).
  // TASK 111 measured Cmd+1 opening Format Cells on the Mac-simulated trial; TASK 112 measured
  // the Windows trial inert. TASK 143 re-measured the Mac build fresh (battery `f-ctrl-1` + the
  // chord probes `meta-1`/`ctrl-1` in `.probe/t143/keys.mjs`): the official opens no dialog on
  // Cmd+1 there either — the keyboard chord is gone on both platforms (Format Cells stays
  // reachable through the ribbon and the context menu).
  // TASK 90 A/B: the B/I/U chords toggle the ribbon checkboxes through the same
  // command path as the checkbox click (`executeCommand(name, name, !checked)`), so
  // the chord and the button are one and the same command.
  if (control && !event.shiftKey && !event.altKey) {
    const chordMap: Record<string, string | undefined> = { b: 'fontWeight', i: 'fontItalic', u: 'fontUnderline' };
    const chord = chordMap[event.key.toLowerCase()];
    if (chord) {
      // TASK 110: the core grid consumes the same chord (its keydown preventDefaults it, like the official's
      // sheet core); when it already acted, only re-sync the ribbon state or the chord would toggle twice.
      if (event.defaultPrevented) { designer.invalidate(); return true; }
      event.preventDefault();
      designer.executeCommand(chord, chord, !designer.getCommandState(chord).checked);
      designer.invalidate();
      return true;
    }
    /* TASK 156 (`.probe/t156/dbg-undo.mjs`, both sides): Ctrl+Z / Ctrl+Y are DESIGNER-level chords —
     * the trial undoes ribbon commands (Border, Merge & Center, ...) even when focus sits on a
     * ribbon button, i.e. outside the grid whose own keydown would consume them. The grid path
     * still wins: when the core already handled the chord (`defaultPrevented`) do not act twice. */
    const key = event.key.toLowerCase();
    if (key === 'z' || key === 'y') {
      if (event.defaultPrevented) return true;
      event.preventDefault();
      designer.executeCommand(key === 'z' ? 'undo' : 'redo', key === 'z' ? 'undo' : 'redo');
      designer.invalidate();
      return true;
    }
  }
  if (event.key !== 'F9') return false;
  // TASK 159 (`.probe/t159/w5-f9g.mjs`/`w5-f9h.mjs`, both sides): F9 on the trial recalculates
  // while the GRID has the keyboard. Our grid keeps focus in the invisible contenteditable
  // "keyboard sink" of the core (TASK 106, `aria-hidden` + empty), which is NOT a text editor —
  // only real editor inputs (the inline cell editor, the formula bar, dialogs) keep the keystroke.
  const inEditor = (el: HTMLElement | null): boolean => {
    if (!el || typeof el.getAttribute !== 'function') return false;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return true;
    const ce = el.closest('[contenteditable="true"]');
    if (!ce) return false;
    return ce.getAttribute('aria-hidden') !== 'true';
  };
  if (inEditor(target)) return false;
  event.preventDefault();
  designer.calculate(!event.shiftKey);
  return true;
}

/**
 * TASK 158 (trial probe `.probe/t158/p8.json`, both sides): Shift+Alt+Right groups the
 * selected FULL rows (or columns), Shift+Alt+Left ungroups them — the trial answers the
 * same way no matter where the focus sits (grid included), so the chord runs in the
 * CAPTURE phase before the core grid can treat the arrows as selection moves. A plain
 * cell selection stays untouched (the trial's Group button and chord are inert there —
 * `.probe/t158/probe-official5.mjs` `group_cellsel`).
 */
export function designerOutlineChord(designer: Designer, event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null;
  if (target?.closest?.('.gc-designer-dialog, .gc-designer-modal, .gc-designer-modeless, .gc-designer-sheet-dialog, .gc-designer-message-box, .gc-command-palette')) return false;
  if (designer.saveFileDialog && target?.closest?.('[role="dialog"], [role="listbox"]')) return false;
  if (!event.shiftKey || !event.altKey || commandModifier(event)) return false;
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return false;
  const workbook = designer.getWorkbook() as { getActiveSheet?: () => WorksheetLike } | undefined;
  const sheet = workbook?.getActiveSheet?.();
  if (!sheet) return false;
  event.preventDefault();
  event.stopPropagation();
  const group = event.key === 'ArrowRight';
  for (const sel of sheet.getSelections?.() ?? []) {
    if (sel.col === -1 && sel.rowCount > 0) {
      const outline = sheet.rowOutlines;
      if (group) outline.group(sel.row, sel.rowCount);
      else outline.ungroupRange(sel.row, sel.rowCount);
    } else if (sel.row === -1 && sel.colCount > 0) {
      const outline = sheet.columnOutlines;
      if (group) outline.group(sel.col, sel.colCount);
      else outline.ungroupRange(sel.col, sel.colCount);
    }
  }
  designer.invalidate?.();
  return true;
}

interface WorksheetLike {
  rowOutlines: { group(index: number, count: number): void; ungroupRange(index: number, count: number): void };
  columnOutlines: { group(index: number, count: number): void; ungroupRange(index: number, count: number): void };
  getSelections?(): { row: number; col: number; rowCount: number; colCount: number }[];
}

/**
 * TASK 121 (measured on the trial with `?platform=win`): F10 is the ribbon access key — the
 * trial moves focus from the grid to the Designer container (`.gc-designer-container`); our
 * core keeps the canvas keyboard caret, so focusing a leaf (the tab strip) would be snatched
 * back — the container keeps it, exactly like the trial. Lives in its own function because the
 * core grid swallows F10 (stopPropagation) before a bubble-phase document listener would see
 * it; the DesignerShell registers it in the CAPTURE phase.
 */
export function designerRibbonAccessKey(designer: Designer, event: KeyboardEvent): boolean {
  void designer;
  const target = event.target as HTMLElement | null;
  if (target?.closest?.('.gc-designer-dialog, .gc-designer-modal, .gc-designer-modeless, .gc-designer-sheet-dialog, .gc-designer-message-box, .gc-command-palette')) return false;
  if (designer.saveFileDialog && target?.closest?.('[role="dialog"], [role="listbox"]')) return false;
  // Headless Chromium reserves F10: some embedders deliver it only as a legacy `keypress`
  // (with `key` empty), so accept the F10 keyCode from any keyboard event we are given.
  const isF10 = event.key === 'F10' || (event.key === '' && event.keyCode === 121);
  if (!isF10 || commandModifier(event) || event.shiftKey || event.altKey) return false;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return false;
  const container = document.querySelector<HTMLElement>('.gc-designer-container') ?? document.querySelector<HTMLElement>('.gc-designer-ribbon');
  if (!container) return false;
  if (container.tabIndex < 0) container.tabIndex = -1;
  event.preventDefault();
  // Stop the keystroke from also reaching the core grid (it treats F10 as grid interaction
  // and would snatch the keyboard caret back to the canvas).
  event.stopPropagation();
  container.focus();
  return true;
}

/**
 * Floating object as the designer's Selection panel and object menus drive it.
 * The contract's `FloatingObject` has the same trio; our core shape objects add
 * the picture extras, so the collections are unified through this view.
 */
export interface SelectableObject {
  name(value?: string): unknown;
  isSelected(value?: boolean): unknown;
  isVisible(value?: boolean): unknown;
}

/** Anything right-clickable/double-clickable in the grid, unified across the four collections. */
export interface HostableObject extends SelectableObject {
  getHost(): HTMLElement[];
  typeName?: string;
  /** The mounted wrapper the core keeps on every floating object (used when `getHost()` throws). */
  element?: HTMLElement;
}

/**
 * Host elements of a floating item, tolerant of the v17+ charts plugin whose `getHost()`
 * throws by contract ("use the legacy-charts plugin"). Those charts still own a mounted
 * `.opensheets-floating-object` wrapper (core `FloatingBase.element`).
 */
export function hostElementsOf(item: HostableObject): HTMLElement[] {
  try {
    return item.getHost();
  } catch {
    return item.element ? [item.element] : [];
  }
}

/** The GC namespace object the core installed globally. */
export function globalGC(): GCRoot | undefined {
  return (globalThis as { GC?: GCRoot }).GC;
}

export const resource = (d: Designer, value: unknown): string => resolveText(value, d.resources);
export function commandOf(d: Designer, name: string): ICommand | undefined {
  return d.getCommand(name) as ICommand | undefined;
}
export function commandText(d: Designer, command: ICommand | undefined, fallback = ''): string {
  if (!command) return fallback;
  const raw = command.text || command.title || fallback;
  return resource(d, raw);
}
export function commandTitle(d: Designer, command: ICommand | undefined, fallback = ''): string {
  if (!command) return fallback;
  return resource(d, command.title || command.text || fallback);
}
export function isBig(d: Designer, command: ICommand | undefined): boolean {
  if (!command) return false;
  if (typeof command.bigButton === 'boolean') return command.bigButton;
  if (typeof command.bigButton === 'string') return command.bigButton.includes('ribbonHeight>toolbarHeight');
  return false;
}
/**
 * Which trigger keeps each contextual tab visible (TASK 74): the trial shows a
 * contextual tab while its object is part of the current selection — a selected
 * shape (Shape Format), the active cell inside a pivot (PivotTable Analyze/Design),
 * inside a table (Table Design), a selected chart (Chart Design) or a cell
 * holding a sparkline (Sparkline). Custom configs may add tabs with their own
 * trigger; an unknown trigger stays visible like the pre-TASK 74 host did.
 *
 * Two rules measured on the trial (`.probe/t74/measure9-official.json`):
 * - a selected floating object takes the "current selection" away from the cell,
 *   so the cell-driven tabs (Table Design, Sparkline) close while an object is
 *   selected (`mix-on-chart`/`mix-on-shape` show only the object tabs);
 * - the trial's charts are anchored shapes, so selecting a chart shows
 *   Shape Format next to Chart Design (`chart-selected` rail).
 */
/** The one trigger shared by BOTH pivot contextual tabs (see the note in `contextualTriggers`). */
const pivotTabTrigger = (d: Designer): boolean => d.hasActivePivot();

export const contextualTriggers: Record<string, (d: Designer) => boolean> = {
  /* Trial ids (TASK 74): tableDesign, shapeDesign, chartDesign, sparkLineDesign,
   * formulaSparkLineDesign. `shapeFormat` stays as the alias of the pre-TASK 74 id. */
  tableDesign: (d) => hasActiveTable(d) && !hasSelectedObject(d),
  shapeDesign: (d) => d.hasSelectedShapes() || hasSelectedChart(d),
  shapeFormat: (d) => d.hasSelectedShapes() || hasSelectedChart(d),
  chartDesign: (d) => hasSelectedChart(d),
  sparkLineDesign: (d) => hasActiveSparkline(d) && !hasSelectedObject(d),
  formulaSparkLineDesign: (d) => hasActiveFormulaSparkline(d) && !hasSelectedObject(d),
  /* TASK 77: ONE function object for both pivot tabs. The ribbon's fresh-tab activation detects
   * "tabs sharing one trigger" by reference identity; two lambdas with the same body counted as
   * two triggers and the trial-vs-ours probe (t77-follow) showed our ribbon then activated the
   * LAST member (Design) after pivot creation, while the trial activates `PivotTable Analyze`. */
  pivotTableAnalyze: pivotTabTrigger,
  pivotTableDesign: pivotTabTrigger,
};

/** Register (or override) the visibility trigger of a contextual ribbon tab. */
export function setContextualTrigger(panelId: string, trigger: (d: Designer) => boolean): void {
  contextualTriggers[panelId] = trigger;
}

/** The trigger function registered for a panel (undefined when it has none). */
export function contextualTrigger(panel: IRibbonPanel): ((d: Designer) => boolean) | undefined {
  return contextualTriggers[panel.id];
}

export function contextualTabVisible(d: Designer, panel: IRibbonPanel): boolean {
  const trigger = contextualTrigger(panel);
  return trigger ? trigger(d) : true;
}

export function currentRibbon(d: Designer): { panels: IRibbonPanel[]; ribbonHeight: number } {
  const ribbon = resolveRibbon(d.getConfig());
  // Contextual tabs (Shape Format, PivotTable Analyze/Design, ...) only exist while their trigger holds.
  const contextual = ribbon.contextualPanels.filter((panel) => contextualTabVisible(d, panel));
  return { panels: [...ribbon.panels, ...contextual], ribbonHeight: ribbon.ribbonHeight };
}

export function useRibbonWidth(): number {
  const designer = useDesigner();
  const readWidth = useCallback((): number => {
    const hostWidth = designer.host.clientWidth;
    if (typeof hostWidth === 'number' && hostWidth > 0) return hostWidth;
    return typeof window !== 'undefined' ? window.innerWidth : 1440;
  }, [designer]);
  const subscribe = useCallback((notify: () => void) => {
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(notify) : null;
    const resizeWindow = typeof window !== 'undefined' ? window : null;
    observer?.observe(designer.host);
    resizeWindow?.addEventListener('resize', notify);
    return () => {
      observer?.disconnect();
      resizeWindow?.removeEventListener('resize', notify);
    };
  }, [designer]);
  return useSyncExternalStore(subscribe, readWidth, readWidth);
}

/**
 * Open a ribbon dropdown (TASK 60 item 1).
 *
 * The trial keeps exactly one ribbon popup open, and a press on the control that owns the
 * open popup toggles it CLOSED instead of re-opening it (measured: clicking the collapsed
 * "Cells" group twice leaves nothing open). The dismissal happens on pointerdown, i.e. before
 * the click that would re-open the menu, so the open path must consume the toggle marker the
 * dismissal handler left behind.
 */
export function openRibbonMenu(d: Designer, command: string, anchor: DOMRect, owner: HTMLElement | null, keepParent = false): void {
  d._menuOwner = owner;
  if (d._menuToggleClosedByPress) {
    d._menuToggleClosedByPress = false;
    return;
  }
  /* TASK 156 (`.probe/t156/dbg-cf.mjs`, both sides): a split button INSIDE an open group flyout
   * opens its own popup next to the flyout — the trial keeps BOTH open (`keepParent`). */
  d.openMenu = { command, anchor, level: 0, nonce: Date.now() + Math.random(), ...(keepParent && d.openMenu ? { parent: d.openMenu } : {}) };
  d.invalidate();
}

export function columnName(col: number): string {
  let out = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}
