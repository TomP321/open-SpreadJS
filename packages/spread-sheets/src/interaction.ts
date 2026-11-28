import { applyMask, applyMaskInfo, type MaskOptions } from './features/input-mask.js';
import { applyInsets, hitButton, parseInsets, type ButtonRect } from './features/cell-extras.js';
import { filterMenu } from './features/filter-menu.js';
import { compactMenu, renderMenu, type MenuItemData } from './features/context-menu.js';
import { ltext } from './localization.js';
import type { CommandOptions } from './commands.js';
import { CommentUi } from './comment-ui.js';
import { HideRowFilter, type RowFilterBase } from './features/filters.js';
import type { WorkbookRenderer } from './rendering.js';
import type { Worksheet } from './worksheet.js';
import { Range, Style } from './primitives.js';
import { adjustFormula } from './range.js';
import { Events } from './events.js';
import { notImplemented } from './not-implemented.js';
import { GeneralFormatter } from './formatter.js';
import { FormulaHints } from './features/formula-hints.js';
import { referenceAllowed, insertReference, closeFormulaParentheses } from './features/formula-point.js';
import { colorFormula, parseReference } from './features/formula-color.js';
import { detectPastedText, parseExcelHtml, type PastedCell } from './features/paste-excel.js';
import { FormulaParseError } from './calc/errors.js';
import { astToText, parseFormula, translateRefs } from './calc/parser.js';
import { getActiveCalcLanguagePackage } from './calc/language-packages.js';
import { CultureManager } from './culture.js';
import { columnLabel } from './rendering.js';
import { TableSheet } from './tablesheet/index.js';
import { commandConstants } from './command-constants.js';
import { hasValidationDropdown, validationDropdownRect } from './rendering-draw.js';
import { GC } from './generated/enums.js';

/** Items one wheel event moves, the trial's fixed step (see the wheel handler: TASK 90 C). */
const WHEEL_ITEMS = 3;

export function encodeTSV(rows: unknown[][]): string {
  return rows.map(row => row.map(value => {
    const text = value == null ? '' : String(value);
    return /[\t\n\r"]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
  }).join('\t')).join('\r\n');
}
export function decodeTSV(text: string): string[][] {
  const rows: string[][] = [], row: string[] = [];
  let field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && (!field || quoted)) {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; } else quoted = !quoted;
    } else if (char === '\t' && !quoted) { row.push(field); field = ''; }
    else if ((char === '\r' || char === '\n') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push([...row]); row.length = 0; field = '';
    } else field += char;
  }
  if (field || row.length || !rows.length) { row.push(field); rows.push(row); }
  return rows;
}
export function seriesValue(values: unknown[], index: number): unknown {
  if (values.length > 1 && values.every(v => typeof v === 'number')) return Number(values[0]) + index * (Number(values[1]) - Number(values[0]));
  if (values.every(v => v instanceof Date)) {
    const first = (values[0] as Date).getTime();
    return new Date(first + index * (values.length > 1 ? (values[1] as Date).getTime() - first : 86400000));
  }
  return values[((index % values.length) + values.length) % values.length];
}
interface Cell { row: number; col: number }
interface Drag { kind: 'select' | 'resizeRow' | 'resizeCol' | 'fill' | 'move' | 'resizeTable'; start: Cell; range: Range; initial: number; startPixel: number; last: Cell; table?: string; original?: Range; extend?: boolean }

/** One Gantt chart taskbar hit: the task and the interaction zone under the pointer. */
type GanttHit = { task: unknown; zone: 'move' | 'link' | 'resize' | 'progress' };
/** The GanttSheet members the chart interaction uses (structural to avoid an import cycle). */
type GanttChartApi = {
  _ganttChartHit(x: number, y: number): { task: unknown; row: number; zone: GanttHit['zone'] } | undefined;
  _ganttCursorFor(zone: GanttHit['zone']): string;
  _ganttTipLines(hit: GanttHit, pointerX: number, pointerY: number, dragging?: boolean): string[];
  _applyGanttDrag(hit: GanttHit, fromX: number, toX: number, toY: number): void;
  _chartPreview?: { task: unknown; x: number; y: number } | undefined;
};

/** macOS / iOS: the platform whose "delete" key is Backspace and whose multi-select modifier is Cmd. */
export function isMacPlatform(): boolean {
  const nav = (typeof navigator === 'undefined' ? undefined : navigator) as (Navigator & { userAgentData?: { platform?: string } }) | undefined;
  if (!nav) return false;
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform ?? nav.platform ?? '') || /Macintosh|Mac OS X/.test(nav.userAgent ?? '');
}

/** TASK 125: true in the real Gecko engine (`mozInnerScreenX` is Firefox-only; absent from
 *  Chromium and from jsdom, so unit tests and the Chromium gates never take the Gecko paths). */
export function isGeckoRuntime(): boolean {
  return typeof window !== 'undefined' && 'mozInnerScreenX' in window;
}

/** TASK 125: the trial keys its wheel pipeline off the UA string, not the engine (see the wheel
 *  handler): Firefox claims it with "Firefox" in the UA. */
export function isFirefoxUserAgent(): boolean {
  const nav = (typeof navigator === 'undefined' ? undefined : navigator) as Navigator | undefined;
  return !!nav && /firefox/i.test(nav.userAgent ?? '');
}

/**
 * TASK 114: the separator the decimal/point key must produce. With an active calc language
 * package its `numberDecimalSeparator` decides (the Italian package: ','), otherwise the
 * current culture's NumberFormat (it-IT: ','); plain en builds stay on '.'.
 */
function cellDecimalSeparator(): string {
  const pkg = getActiveCalcLanguagePackage();
  if (pkg) return pkg.numberDecimalSeparator;
  return CultureManager.getCultureInfo(CultureManager.culture())?.NumberFormat.numberDecimalSeparator ?? '.';
}
export class Interaction {
  private abort = new AbortController();
  private hints: FormulaHints;
  private formulaLayer?: HTMLElement;
  private editorContainer?: HTMLElement;
  private referenceLayers: HTMLElement[] = [];
  private drag?: Drag;
  private anchor: Cell = { row: 0, col: 0 };
  private editing?: { sheet: Worksheet; row: number; col: number; oldValue: unknown; enter: boolean };
  private buttonPress?: { row: number; col: number; index: number };
  private pointReference?: { start: number; end: number; anchor: Cell; last: Cell };
  private pointDragging = false;
  private formulaBar?: HTMLElement;
  private cut = false;
  private clipboard?: { sheet: Worksheet; range: Range; values: unknown[][]; formulas: unknown[][]; styles: (Style | null)[][] };
  private menu?: HTMLElement;
  /** TASK 108: the open in-cell list validation dropdown. */
  private validationList?: HTMLElement;
  private ants?: ReturnType<typeof setInterval>;
  private tabDrag?: number;
  private tabPointerX = 0;
  private tabPointerY = 0;
  /** Drag feedback while a sheet tab is moved: the drop marker above the strip and the ghost label at the pointer. */
  private tabDragMarker?: HTMLDivElement;
  private tabDragGhost?: HTMLDivElement;
  private touch?: { x: number; y: number; moved: boolean };
  private touchPress?: { x: number; y: number; timer: ReturnType<typeof setTimeout> };
  private ganttDrag?: { hit: GanttHit; fromX: number; fromY: number };
  private ganttTipEl?: HTMLElement;
  readonly commentUi: CommentUi;
  /** TASK 106: invisible contenteditable focus target — see the constructor for why. */
  readonly keyboardSink: HTMLElement;
  /** TASK 114: character of the printable keydown waiting for its keypress (idle-cell typing). */
  private pendingType?: string;
  /** TASK 114: true while a dead-key/IME composition started on the sink runs over an idle cell. */
  private idleComposition = false;
  constructor(readonly view: WorkbookRenderer) {
    const { root, overlay, editor, tabs } = view, signal = this.abort.signal;
    this.commentUi = new CommentUi(view);
    this.hints = new FormulaHints(view.workbook, editor, (start, end, value) => { editor.setRangeText(value, start, end, 'end'); editor.dispatchEvent(new Event('input', { bubbles: true })); editor.focus(); });
    root.addEventListener('keydown', event => this.keydown(event), { signal });
    overlay.addEventListener('pointerdown', event => this.pointerDown(event), { signal });
    overlay.addEventListener('pointermove', event => this.pointerMove(event), { signal });
    overlay.addEventListener('pointerleave', () => {
      if (view.hoverCell) { view.hoverCell = undefined; view.schedule(); }
      this.hideGanttTip();
      view.overlay.style.cursor = '';
    }, { signal });
    overlay.addEventListener('pointerup', event => this.pointerUp(event), { signal });
    overlay.addEventListener('pointercancel', () => { this.drag = undefined; this.touch = undefined; this.cancelTouchPress(); }, { signal });
    overlay.addEventListener('dblclick', event => this.doubleClick(event), { signal });
    /* TASK 119 (`.probe/t119/wheelburst.mjs`): the trial does not cancel the default action of a
     * plain wheel event, so Chrome keeps the wheel pipeline NON-blocking and hands it every notch.
     * Our old always-blocking (`{ passive: false }` + `preventDefault()`) listener made Chrome drop
     * the notches the main thread had not acknowledged yet: a burst of 300 trusted wheel notches
     * moved the trial's sheet 900 rows (exactly 3 per notch, whatever `deltaY` — curve in
     * `.probe/t119/wheelcurve.log`) and ours only 495, and the 10,000-row wheel run of the bench
     * took 116 s against the trial's 38 s. So plain scrolling now runs in a passive listener, like
     * the trial. Only Ctrl+wheel needs `preventDefault()` (to stop the browser's own page zoom),
     * and that blocking listener is attached only while a Ctrl+wheel gesture is in play — the
     * first Ctrl+wheel notch (or a held Control key) attaches it, a plain notch or `Control` keyup
     * (or losing the window) drops it again; see `setWheelBlocking`. */
    /** The wheel semantics both listeners share; neither cancels the event itself — `wheelZoom`
     *  cancels it before delegating here. */
    /* TASK 125 (Firefox on Windows, probes `.probe/t125-p4..6.log`, both sides in Firefox 159):
     * the trial picks its wheel PIPELINE from the UA string, not from the engine it runs in. In a
     * Gecko engine whose UA claims Chrome (our `?platform=win` harness) the trial's Chrome-only
     * pipeline never fires: nine trusted notches scroll 0 rows and Ctrl+wheel leaves the zoom at 1
     * (`.probe/t125-p3.log`, `t125-p4.log`). In Firefox with its real UA a different formula runs
     * (all trusted, zoom 1/1.5/0.5):
     *   - vertical rows = deltaY/10, horizontal columns = deltaX/10, Shift+wheel maps deltaY onto
     *     the columns (100 -> 10, 53 -> 5, -53 -> -5; zoom-independent);
     *   - sub-item deltas accumulate: dy3 six times steps one row between the 4th and 5th notch,
     *     dy4 twice steps at the 2nd — the trial keeps the running fraction (its animated scroll
     *     decides WHICH notch shows the step); we accumulate it and step whole items;
     *   - Ctrl+wheel does NOT scroll and steps the zoom by -deltaY*0.005 (1 -> 0.5 -> 0.25, dy120
     *     +0.6, dy300 +1.5), clamped to the trial's documented 0.25..5 range (0.25 observed).
     * The Chromium pipeline below is untouched: the TASK 90/112/119 gates measure the trial there. */
    let ffCarryRows = 0;
    let ffCarryCols = 0;
    const ffStep = (delta: number, onRows: boolean): number => {
      // `Math.round(... * 1e6)` first: float noise must not eat a whole notch when the carried
      // fraction makes the total an exact integer (0.29999999999999982 + -5.3 reads as -5.0000000001).
      const next = Math.round(((onRows ? ffCarryRows : ffCarryCols) + delta / 10) * 1e6) / 1e6;
      /* Truncate toward zero and keep the fraction: the trial's settled distance for line-sized
       * deltas is the whole number of tenths (six dy3 notches -> 1 row, `.probe/t125-p5.log`;
       * WHICH notch the trial's animated scroll shows the step on varies with the frame timing). */
      const step = Math.trunc(next);
      if (onRows) ffCarryRows = next - step; else ffCarryCols = next - step;
      return step;
    };
    const firefoxWheel = (event: WheelEvent): void => {
      if (event.ctrlKey && view.workbook.options.allowUserZoom) {
        const s = view.sheet!;
        const oldZoomFactor = s.zoom();
        const newZoomFactor = Math.max(0.25, Math.min(4, Math.round((oldZoomFactor - event.deltaY * 0.005) * 100) / 100));
        if (newZoomFactor === oldZoomFactor) return;
        const info = { sheet: s, oldZoomFactor, newZoomFactor, cancel: false };
        s._emit(Events.ViewZooming, info);
        if (!info.cancel) { s.zoom(newZoomFactor); s._emit(Events.ViewZoomed, info); }
        return;
      }
      const rows = event.shiftKey ? 0 : ffStep(event.deltaY, true);
      const columns = ffStep(event.shiftKey ? event.deltaY : event.deltaX, false);
      if (rows) view.scrollItems(true, rows);
      if (columns) view.scrollItems(false, columns);
    };
    const wheelHandle = (event: WheelEvent): void => {
      if (isFirefoxUserAgent()) { firefoxWheel(event); return; }
      /* Gecko engine, non-Firefox UA: the trial's Chrome pipeline throws on its Chrome-only APIs and
       * the event is lost — matching that means scrolling nothing here as well (TASK 125). */
      if (isGeckoRuntime()) return;
      if (event.ctrlKey && view.workbook.options.allowUserZoom) {
        /* TASK 90 round 4 (`.probe/t90/zoomwheel.mjs`): the trial steps zoom by a FIXED 0.15 per
         * Ctrl+wheel event - independent of the notch size (deltaY 30, 60, 120 and 300 all give
         * 1 -> 1.15 -> 1.3 -> 1.45 ...), clamped to its 0.1..4 range. */
        const s = view.sheet!, oldZoomFactor = s.zoom(), newZoomFactor = Math.max(0.1, Math.min(4, Math.round((oldZoomFactor + (event.deltaY > 0 ? -0.15 : 0.15)) * 100) / 100));
        const info = { sheet: s, oldZoomFactor, newZoomFactor, cancel: false };
        s._emit(Events.ViewZooming, info);
        if (!info.cancel) { s._setZoomFactor(newZoomFactor); s._emit(Events.ViewZoomed, info); }
        return;
      }
      /* TASK 90 C: the trial steps whole items per wheel event (3 rows, 3 columns), whatever the
       * delta magnitude or mode (measured `.probe/t90/wheel3-r1.json`, both with the default 20px
       * rows and with explicit 40px rows / 120px columns, at zoom 1, 1.5 and 4; TASK 119 re-ran
       * the curve to deltaY 20000 in `.probe/t119/wheelcurve.log` — still exactly 3). The pixel
       * formula below it replaces ignored the small deltas a touchpad sends: deltaY 1, 4 and 20
       * scrolled nothing at all, which is the reported "the mouse wheel / touchpad does not
       * scroll". Shift+wheel and deltaX move sideways, like the trial. */
      /* TASK 119: Chrome merges a high-rate wheel stream (fast mouse wheel, trackpad) into ONE
       * DOM event and exposes the merged notches through `getCoalescedEvents()`. The trial steps
       * per NOTCH, not per DOM event — `.probe/t119/wheelburst.mjs`: 200 notches of 100 px arrive
       * as ~110 DOM events (Chrome sums their deltas, so some read 200) and the trial moved 600
       * rows, 3 per notch, while a step per DOM event moves ~330. A lone event (`getCoalescedEvents()`
       * answers the event itself, or nothing as in jsdom and in CDP-synthesised input) keeps the
       * TASK 90 C step of exactly 3 rows. */
      const notches: WheelEvent[] = (() => {
        try {
          // `getCoalescedEvents` is missing from this project's DOM lib for WheelEvent.
          const reader = event as WheelEvent & { getCoalescedEvents?: () => unknown[] };
          const co = typeof reader.getCoalescedEvents === 'function' ? reader.getCoalescedEvents() : [];
          return co.length > 1 ? co as WheelEvent[] : [event];
        } catch {
          return [event];
        }
      })();
      let rows = 0;
      let columns = 0;
      for (const notch of notches) {
        const step = notch.shiftKey ? Math.sign(notch.deltaY) : 0;
        if (notch.shiftKey) columns += step;
        else rows += Math.sign(notch.deltaY);
        if (step === 0) columns += Math.sign(notch.deltaX);
      }
      if (rows) view.scrollItems(true, rows * WHEEL_ITEMS);
      if (columns) view.scrollItems(false, columns * WHEEL_ITEMS);
    };
    const wheelScroll = (event: WheelEvent): void => {
      if (event.ctrlKey) {
        // The blocking listener owns Ctrl+wheel once it is attached; the first Ctrl+wheel of a
        // gesture runs here (a passive listener cannot cancel the browser's page zoom for it).
        if (wheelBlocking) return;
        setWheelBlocking(true);
      } else if (wheelBlocking) {
        setWheelBlocking(false); // a plain notch proves the Control key is up: back to the fast path
      }
      wheelHandle(event);
    };
    root.addEventListener('wheel', wheelScroll, { passive: true, signal });
    /** TASK 119: attached only while Ctrl+wheel is in play (see above): a blocking listener
     *  anywhere on the event's target chain makes Chrome route EVERY wheel event through the main
     *  thread and drop the notches it has not acknowledged yet. */
    const wheelZoom = (event: WheelEvent): void => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      wheelHandle(event);
    };
    let wheelBlocking = false;
    function setWheelBlocking(on: boolean): void {
      if (on === wheelBlocking) return;
      wheelBlocking = on;
      if (on) root.addEventListener('wheel', wheelZoom, { passive: false, signal });
      else root.removeEventListener('wheel', wheelZoom);
    }
    /* Key state is tracked on `document` in the capture phase: the wheel may be over our canvas
     * while the keystroke lands in the cell editor (or the sheet's keyboard sink), and Control can
     * also be pressed/released outside the sheet. */
    document.addEventListener('keydown', (event) => { if (event.key === 'Control') setWheelBlocking(true); }, { capture: true, signal });
    document.addEventListener('keyup', (event) => { if (event.key === 'Control') setWheelBlocking(false); }, { capture: true, signal });
    window.addEventListener('blur', () => setWheelBlocking(false), { signal });
    root.addEventListener('copy', event => this.copy(event, false), { signal });
    root.addEventListener('cut', event => this.copy(event, true), { signal });
    root.addEventListener('paste', event => this.paste(event), { signal });
    root.addEventListener('contextmenu', event => this.contextMenu(event), { signal });
    // TASK 106 (MacBook clipboard): the official trial keeps an unstyled contenteditable DIV focused
    // while the sheet owns the keyboard (measured in designer-compare: document.activeElement is a
    // CE div). Chrome only dispatches native copy/cut/paste ClipboardEvents when focus is inside an
    // editable element — without one, keyboard Ctrl/Cmd+C/X/V stays a plain keydown and the
    // `copy`/`cut`/`paste` listeners above never run (mouse/context-menu copy still worked, which is
    // why the gap went unnoticed). Keep an invisible 1px contenteditable "keyboard sink" inside the
    // root focused; every sheet keystroke and clipboard event bubbles from it to the root listeners.
    this.keyboardSink = document.createElement('div');
    this.keyboardSink.setAttribute('contenteditable', 'true');
    this.keyboardSink.setAttribute('spellcheck', 'false');
    this.keyboardSink.setAttribute('aria-hidden', 'true');
    this.keyboardSink.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;padding:0;border:0;outline:none;opacity:0;overflow:hidden;white-space:pre';
    // The sink must stay empty: block every DOM edit into it (paste insertion is already
    // preventDefault()ed in `paste`; this also covers IME composition and keys that slip past the
    // keydown switch). ClipboardEvent dispatch is unaffected by beforeinput.
    this.keyboardSink.addEventListener('beforeinput', (event) => event.preventDefault(), { signal });
    /* TASK 114 (Windows, Italian users): dead-key and IME sequences (´ then e -> é) run as a text
     * composition on the focused element; while the sheet (not a cell editor) owns the keyboard that
     * element is this sink. The composition must reach the cell as ONE composed character — the
     * composing keys themselves never pre-fill the editor (see `pendingType`). */
    this.keyboardSink.addEventListener('compositionstart', () => { if (!this.editing) { this.pendingType = undefined; this.idleComposition = true; } }, { signal });
    this.keyboardSink.addEventListener('compositionend', (event) => {
      if (!this.idleComposition) return;
      this.idleComposition = false;
      if (!this.editing && event.data) this.startEdit(false, event.data);
    }, { signal });
    // TASK 114: the printable-character path of an idle cell (see `keydown`/`keypress`).
    root.addEventListener('keypress', (event) => this.keypress(event), { signal });
    root.append(this.keyboardSink);
    editor.addEventListener('input', () => {
      const active = this.editing;
      this.pointReference = undefined;
      const mask = active?.sheet.getActualStyle(active.row, active.col).mask as MaskOptions | undefined;
      if (mask?.pattern) {
        // Re-mask from the typed characters only: padding placeholders would otherwise fill slots
        // ahead of the next keystroke (and a removed literal simply comes back).
        const placeholderChar = mask.placeholder || '_';
        const stripped = editor.value.split('').filter((ch) => ch !== placeholderChar).join('');
        const info = applyMaskInfo(stripped, mask, true);
        editor.value = info.value;
        let caret = info.caret;
        while (caret < info.value.length && info.value[caret] !== placeholderChar && !/[0-9a-zA-Z]/.test(info.value[caret])) caret++;
        editor.setSelectionRange(caret, caret);
      }
      this.positionEditor();
      this.hints.update(editor.value, editor.selectionStart);
      const edit = this.editing; if (edit) edit.sheet._emit(Events.EditChange, { sheet: edit.sheet, sheetName: edit.sheet.name(), row: edit.row, col: edit.col, editingText: editor.value });
    }, { signal });
    const updateHintCaret = () => { if (this.editing) this.hints.update(editor.value, editor.selectionStart); };
    editor.addEventListener('click', updateHintCaret, { signal });
    editor.addEventListener('keyup', event => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) updateHintCaret(); }, { signal });
    tabs.addEventListener('pointerdown', event => {
      const hit = this.tabHit(event.clientX, event.clientY); if (!hit) return;
      const pointing = hit.index >= 0 && this.canPoint();
      if (!pointing && !this.endEdit()) return;
      if (pointing) event.preventDefault();
      const wb = view.workbook;
      if (hit.index === -4) { event.stopPropagation(); this.sheetList(); }
      else if (hit.index === -1) { wb.addSheet(wb.getSheetCount()); wb.setActiveSheetIndex(wb.getSheetCount() - 1); }
      // TASK 110 trial: every cluster button moves startSheetIndex by one sheet (clamped); the left
      // arrows work even when nothing is hidden (the clamp turns them into a no-op, like the trial).
      else if (hit.index === -2 || hit.index === -5) { wb.startSheetIndex(Math.max(0, wb.startSheetIndex() - 1)); wb.repaint(); }
      else if (hit.index === -3 || hit.index === -6) { wb.startSheetIndex(Math.min(wb.getSheetCount() - 1, wb.startSheetIndex() + 1)); wb.repaint(); }
      else {
        wb._emit(Events.SheetTabClick, { sheet: wb.getSheet(hit.index), sheetName: wb.getSheet(hit.index).name(), sheetTabIndex: hit.index });
        wb.setActiveSheetIndex(hit.index);
        if (event.button === 0) {
          this.tabDrag = hit.index; this.tabPointerX = event.clientX; this.tabPointerY = event.clientY;
          try { tabs.setPointerCapture(event.pointerId); } catch { /* no active pointer capture (synthetic ids, jsdom, older browsers) — the window-level move/up path still works */ }
        }
      }
      if (pointing) { this.pointReference = undefined; this.positionEditor(); (this.formulaBar ?? editor).focus(); }
      else if (this.menu) this.menu.focus(); else this.focusKeyboard();
    }, { signal });
    tabs.addEventListener('pointermove', event => this.showTabDragFeedback(event), { signal });
    tabs.addEventListener('pointerup', event => {
      const moved = view.tabVertical ? event.clientY - this.tabPointerY : event.clientX - this.tabPointerX;
      if (this.tabDrag !== undefined && Math.abs(moved) > 5 && view.workbook.options.allowSheetReorder) this.dropTab(event);
      this.tabDrag = undefined;
      this.hideTabDragFeedback();
    }, { signal });
    tabs.addEventListener('pointercancel', () => { this.tabDrag = undefined; this.hideTabDragFeedback(); }, { signal });
    signal.addEventListener('abort', () => this.hideTabDragFeedback());
    tabs.addEventListener('dblclick', event => this.renameTab(event), { signal });
    document.addEventListener('keydown', event => { if (this.menu && event.key === 'Escape') { event.preventDefault(); this.closeMenu(); this.focusKeyboard(); } }, { signal });
    document.addEventListener('pointerdown', event => { if (this.menu && !this.menu.contains(event.target as Node)) this.closeMenu(); if (this.validationList && !this.validationList.contains(event.target as Node)) this.closeValidationDropdown(); }, { signal });
    this.registerCommands();
  }
  get isEditing(): boolean { return !!this.editing; }
  private info(cell: Cell, sheetArea = 3) { const sheet = this.view.sheet!; return { sheet, sheetName: sheet.name(), row: cell.row, col: cell.col, sheetArea }; }
  private point(event: MouseEvent): { x: number; y: number } { const rect = this.view.overlay.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; }
  private rootPoint(event: MouseEvent): { x: number; y: number } { const rect = this.view.root.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; }
  private hit(event: MouseEvent) { const { x, y } = this.point(event); return this.view.hitTest(x, y); }
  private tabHit(clientX: number, clientY: number) {
    const rect = this.view.tabs.getBoundingClientRect();
    if (clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return undefined;
    const vertical = this.view.tabVertical;
    const along = vertical ? clientY - rect.top : clientX - rect.left;
    const across = vertical ? clientX - rect.left : clientY - rect.top;
    for (let i = this.view.tabHits.length - 1; i >= 0; i--) {
      const hit = this.view.tabHits[i];
      if (along < hit.x || along >= hit.x + hit.width) continue;
      if (hit.cross && (across < hit.cross[0] || across >= hit.cross[1])) continue;
      return hit;
    }
    return undefined;
  }
  /**
   * Where a dragged tab would land, as the strip coordinate of the insertion edge: the left edge of the slot
   * under the pointer, the first slot's left edge before the strip, the last slot's right edge after it
   * (the same rule `dropTab` applies).
   */
  private tabDropEdge(along: number): number | undefined {
    const slots = this.view.tabSlotRects;
    const slot = slots.find(s => along >= s.x && along < s.x + s.width);
    if (slot) return slot.x;
    const first = slots[0], last = slots[slots.length - 1];
    if (first && along < first.x) return first.x;
    if (last && along >= last.x + last.width) return last.x + last.width;
    return undefined;
  }
  /**
   * Sheet-tab drag feedback, as observed on the official (black-box): once the pointer has moved more than
   * the drag threshold, a small down-pointing black triangle (6 x 3 px) sits just above the strip on the
   * insertion edge, and a light-blue label with the sheet name follows the pointer.
   */
  private showTabDragFeedback(event: PointerEvent): void {
    const view = this.view, wb = view.workbook;
    if (this.tabDrag === undefined || view.tabVertical || !wb.options.allowSheetReorder) return;
    if (Math.abs(event.clientX - this.tabPointerX) <= 5 && !this.tabDragGhost) return;
    const rootRect = view.root.getBoundingClientRect(), tabRect = view.tabs.getBoundingClientRect();
    if (!this.tabDragMarker) {
      const marker = document.createElement('div');
      marker.className = 'gc-tab-drag-marker';
      Object.assign(marker.style, { position: 'absolute', width: '0', height: '0', borderLeft: '3px solid transparent', borderRight: '3px solid transparent', borderTop: '3px solid #000', pointerEvents: 'none', zIndex: '20' });
      view.root.appendChild(marker);
      this.tabDragMarker = marker;
    }
    if (!this.tabDragGhost) {
      const ghost = document.createElement('div');
      ghost.className = 'gc-tab-drag-ghost';
      ghost.textContent = wb.getSheet(this.tabDrag)?.name() ?? '';
      Object.assign(ghost.style, { position: 'absolute', height: '20px', lineHeight: '20px', padding: '0 2px', borderRadius: '3px', background: '#dfeaf8', color: '#494949', font: '15px Calibri' /* the tab labels' family: same fallback where Calibri is missing */, whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: '20' });
      view.root.appendChild(ghost);
      this.tabDragGhost = ghost;
    }
    const edge = this.tabDropEdge(event.clientX - tabRect.left);
    if (edge === undefined) this.tabDragMarker.style.display = 'none';
    else Object.assign(this.tabDragMarker.style, { display: '', left: `${tabRect.left - rootRect.left + edge - 3}px`, top: `${tabRect.top - rootRect.top - 7}px` });
    Object.assign(this.tabDragGhost.style, { left: `${event.clientX - rootRect.left - 15}px`, top: `${event.clientY - rootRect.top - 9}px` });
  }
  private hideTabDragFeedback(): void {
    this.tabDragMarker?.remove(); this.tabDragMarker = undefined;
    this.tabDragGhost?.remove(); this.tabDragGhost = undefined;
  }
  /** The trial drops onto the tab whose slot contains the cursor: the dragged sheet takes that tab's index (inserting before it). */
  private dropTab(event: PointerEvent): void {
    const view = this.view, wb = view.workbook, from = this.tabDrag!;
    const rect = view.tabs.getBoundingClientRect();
    const along = (view.tabVertical ? event.clientY : event.clientX) - (view.tabVertical ? rect.top : rect.left);
    const slots = view.tabSlotRects;
    const slot = slots.find(s => along >= s.x && along < s.x + s.width);
    let target: number;
    if (slot) target = slot.index > from ? slot.index - 1 : slot.index;
    else {
      const first = slots[0], last = slots[slots.length - 1];
      // Past either end of the strip the trial clamps the drop to the first or last slot.
      if (first && along < first.x) target = 0;
      else if (last && along >= last.x + last.width) target = wb.getSheetCount() - 1;
      else return;
    }
    if (target === from) return;
    const sheet = wb.getSheet(from), info = { sheet, sheetName: sheet.name(), fromIndex: from, toIndex: target, cancel: false };
    wb._emit(Events.SheetMoving, info);
    if (!info.cancel && wb.changeSheetIndex(sheet.name(), target)) wb._emit(Events.SheetMoved, info);
  }
  private registerCommands(): void {
    const cm = this.view.workbook.commandManager();
    // The 6th tuple field `cyc` marks the Enter/Tab moves (TASK 106): with a multi-cell block
    // selected they cycle the ACTIVE cell through the block (Excel's "Enter moves down through the
    // selection") instead of collapsing it, like the official. The arrow keys stay plain moves.
    const keys: [string, number, number, number, boolean?, boolean?][] = [['navigationLeft', 37, 0, -1], ['navigationUp', 38, -1, 0], ['navigationRight', 39, 0, 1], ['navigationDown', 40, 1, 0], ['moveToNextCell', 9, 0, 1, false, true], ['moveToPreviousCell', 9, 0, -1, true, true], ['commitInputNavigationDown', 13, 1, 0, false, true], ['commitInputNavigationUp', 13, -1, 0, true, true]];
    for (const [name, key, dr, dc, shift, cyc] of keys) cm.register(name, { execute: () => { if (!cyc || !this.moveActiveInBlock(dr, dc)) this.navigate(dr, dc); return true; } }, key, false, shift ?? false);
    /* TASK 110 (measured on the trial on a Windows/Linux page AND Mac-simulated with navigator.platform
     * 'MacIntel': Ctrl+B/I/U and Cmd+B/I/U toggle the format of every selected cell, flipping that
     * cell's own current value — Ctrl+B on a bold cell makes it normal, the underline toggles its
     * bit in the decoration mask and keeps lineThrough etc.). The official registers these as
     * command-manager chords, so the same platform mapping as every other chord applies. */
    const cloneStyle = (style: Record<string, unknown> | null): Record<string, unknown> | null => {
      if (!style) return null;
      const clone = (style as { clone?: () => Record<string, unknown> }).clone;
      return typeof clone === 'function' ? clone.call(style) : { ...style };
    };
    const formatCommand = (mutate: (style: { fontWeight?: string; fontStyle?: string; textDecoration?: number }) => void) => {
      let snapshot: { row: number; col: number; style: Record<string, unknown> | null }[] = [];
      return {
        canUndo: true,
        execute: (_context: unknown, _options: unknown, isUndo: boolean): boolean => {
          const s = this.view.sheet!;
          if (isUndo) { for (const entry of snapshot) s.setStyle(entry.row, entry.col, entry.style as never); snapshot = []; return true; }
          snapshot = [];
          s.suspendPaint();
          try {
            for (const range of s.getSelections()) {
              const row0 = Math.max(0, range.row), row1 = range.row < 0 ? s.getRowCount() - 1 : range.row + Math.max(1, range.rowCount) - 1;
              const col0 = Math.max(0, range.col), col1 = range.col < 0 ? s.getColumnCount() - 1 : range.col + Math.max(1, range.colCount) - 1;
              for (let r = row0; r <= row1; r++) for (let c = col0; c <= col1; c++) {
                const style = s.getStyle(r, c) as { fontWeight?: string; fontStyle?: string; textDecoration?: number } | null;
                snapshot.push({ row: r, col: c, style: cloneStyle(style) });
                const next = cloneStyle(style ?? {}) as { fontWeight?: string; fontStyle?: string; textDecoration?: number };
                mutate(next);
                s.setStyle(r, c, next as never);
              }
            }
          } finally { s.resumePaint(); }
          return true;
        },
      };
    };
    cm.register('formatBold', formatCommand((st) => { st.fontWeight = st.fontWeight === 'bold' ? 'normal' : 'bold'; }), 66, true);
    cm.register('formatItalic', formatCommand((st) => { st.fontStyle = st.fontStyle === 'italic' ? 'normal' : 'italic'; }), 73, true);
    cm.register('formatUnderline', formatCommand((st) => { const mask = Number(st.textDecoration ?? 0); st.textDecoration = mask & 1 ? mask & ~1 : mask | 1; }), 85, true);
    /* TASK 110 (trial-measured, row with filled runs 1..4 and 10..12): Ctrl+Right from 1 -> 4 (edge of
     * the filled run), 4 -> 10 (first filled of the next run), 10 -> 12, 12 -> 19 (sheet edge); from an
     * EMPTY cell the chord lands on the first filled cell in the direction (5 -> 4, 9 -> 4) or the sheet
     * edge when no data follows (13 -> 19). Shift+chord extends the selection to the landing cell
     * (measured selection [2,5,1,15] active (2,5) from (2,19)). With a multi-cell block selection that
     * contains the active cell, Ctrl+arrows move the ACTIVE cell to the block edge instead (trial: active
     * 5 of block [2,5,1,15] stays at 5 on Ctrl+Left — the TASK 106 selection-cycling family). */
    const edgeJump = (dr: number, dc: number, extend: boolean): boolean => {
      const s = this.view.sheet!;
      const row = s.getActiveRowIndex(), col = s.getActiveColumnIndex();
      if (row < 0 || col < 0) { this.navigate(dr, dc); return true; }
      const rows = s.getRowCount(), cols = s.getColumnCount();
      const filled = (r: number, c: number) => { const v = s.getValue(r, c); return v !== null && v !== undefined && v !== ''; };
      const block = s.getSelections().at(-1);
      if (!extend && block && block.row >= 0 && block.col >= 0 && (block.rowCount > 1 || block.colCount > 1) && block.contains(row, col)) {
        const br1 = block.row + block.rowCount - 1, bc1 = block.col + block.colCount - 1;
        const tr = dr > 0 ? br1 : dr < 0 ? block.row : row;
        const tc = dc > 0 ? bc1 : dc < 0 ? block.col : col;
        s._setUserSelections([...s.getSelections().slice(0, -1), new Range(block.row, block.col, block.rowCount, block.colCount)], tr, tc);
        this.anchor = { row: tr, col: tc };
        this.view.showCell(tr, tc);
        return true;
      }
      const inRange = (r: number, c: number) => r >= 0 && r < rows && c >= 0 && c < cols;
      const edgeCell = () => ({ row: dr > 0 ? rows - 1 : dr < 0 ? 0 : row, col: dc > 0 ? cols - 1 : dc < 0 ? 0 : col });
      let r = row, c = col;
      const next = () => ({ row: r + dr, col: c + dc });
      let n = next();
      if (inRange(n.row, n.col) && filled(r, c) && filled(n.row, n.col)) {
        while (inRange(n.row, n.col) && filled(n.row, n.col)) { r = n.row; c = n.col; n = next(); } // run to its edge
      } else {
        while (inRange(n.row, n.col) && !filled(n.row, n.col)) { r = n.row; c = n.col; n = next(); } // over the empty stretch
        if (inRange(n.row, n.col)) { r = n.row; c = n.col; } // first filled cell in the direction
        else { const e = edgeCell(); if (!inRange(r, c) || !filled(r, c)) { r = e.row; c = e.col; } } // no data ahead: the sheet edge
      }
      if (extend) {
        /* TASK 120 (measured live on `?side=official&platform=win`, Regions sheet):
         * - with a block selection that contains the active cell, Ctrl+Shift+arrows extend the
         *   WHOLE block to the landing cell (F1:F5 + Ctrl+Shift+Left -> A1:F5, active stays on F5);
         *   the plain anchor-bbox (`selectTo`) collapsed that to the anchor row.
         * - Shrink rule: when the active cell sits ON the block edge in the pressed direction and
         *   the block extends on the opposite side, the chord un-selects from that far side down
         *   to the active row/column (A1:F5 + Ctrl+Shift+Left + Ctrl+Shift+Down -> row 5 A5:F5;
         *   all-sheets + Ctrl+Shift+Down -> row 200; + Ctrl+Shift+Right -> single T200). */
        const sels = s.getSelections();
        const last = sels.at(-1);
        if (last && last.row >= 0 && last.col >= 0 && last.contains(row, col)) {
          const top = last.row, bottom = last.row + last.rowCount - 1, left = last.col, right = last.col + last.colCount - 1;
          let range: Range;
          if (dr < 0 && top === row && row < bottom) range = new Range(top, left, row - top + 1, right - left + 1);
          else if (dr > 0 && bottom === row && top < row) range = new Range(row, left, bottom - row + 1, right - left + 1);
          else if (dc < 0 && left === col && col < right) range = new Range(top, left, bottom - top + 1, col - left + 1);
          else if (dc > 0 && right === col && left < col) range = new Range(top, col, bottom - top + 1, right - col + 1);
          else {
            const uTop = Math.min(top, r), uBottom = Math.max(bottom, r), uLeft = Math.min(left, c), uRight = Math.max(right, c);
            range = new Range(uTop, uLeft, uBottom - uTop + 1, uRight - uLeft + 1);
          }
          s._setUserSelections([...sels.slice(0, -1), range], row, col);
          this.anchor = { row, col };
        } else {
          this.selectTo(r, c, true);
        }
      } else {
        this.selectTo(r, c, false);
      }
      this.view.showCell(r, c);
      return true;
    };
    for (const [key, dr, dc] of [[37, 0, -1], [38, -1, 0], [39, 0, 1], [40, 1, 0]] as const) for (const extend of [false, true]) {
      const direction = key === 37 ? 'Left' : key === 38 ? 'Up' : key === 39 ? 'Right' : 'Down';
      cm.register(`navigationEdge${direction}${extend ? 'Selection' : ''}`, { execute: () => edgeJump(dr, dc, extend) }, key, true, extend);
    }
    cm.register('undo', { execute: () => { this.view.workbook.undoManager().undo(); return true; } }, 90, true);
    cm.register('redo', { execute: () => { this.view.workbook.undoManager().redo(); return true; } }, 89, true);
    // macOS: the "delete"/redo modifier is Cmd, and Cmd+Shift+Z is the standard redo (the official
    // trial runs on a Mac maps it). Registered only on Mac so the measured PC Ctrl+Shift+Z stays a
    // no-op like the official's Windows build.
    if (isMacPlatform()) cm.register('redoShift', { execute: () => { this.view.workbook.undoManager().redo(); return true; } }, 90, true, true);
    cm.register('clearValues', { canUndo: true, execute: (context, options, isUndo) => commandConstants.clearValues.execute(context, options, isUndo) === true }, 46);
    cm.register('startEdit', { execute: () => { this.startEdit(); return true; } }, 113);
    // TASK 112 (Windows Ctrl+D / Ctrl+R, measured on the trial): fill the selection from the
    // top (D) or left (R) cell of the block; formulas move relatively; undoable as one step.
    for (const [name, key, vertical] of [['fillDown', 68, true], ['fillRight', 82, false]] as const) {
      // The undo entry is the fill transaction itself (one step for the whole block), so the key
      // command itself must not add a second one.
      cm.register(name, { canUndo: false, execute: () => { this._fillSelection(vertical); return true; } }, key, true);
    }
    const endpoint = (end: boolean, ctrl: boolean, extend: boolean, usedLast = false) => {
      const s = this.view.sheet!;
      // TASK 106 (black-box, designer-compare): the Ctrl+End KEY moves to the last cell of the
      // USED RANGE, Excel-style — measured A1 on a fresh sheet and [29,7] with data through row 29
      // and column 7 (ours used to land on the sheet's last cell [199,19]). Shift+Ctrl+End keeps
      // extending to the sheet's last row/column (measured [0,0,200,20] from A1), and so does
      // `commandManager().execute({cmd:'navigationLast'})` (measured row 199 on a fresh sheet),
      // which is why the key runs its own command name. Home/End stay in the current row band.
      const used = ctrl && end && !usedLast ? { row: s.getRowCount() - 1, col: s.getColumnCount() - 1 } : s._usedRange();
      const row = ctrl ? end ? used.row : 0 : s.getActiveRowIndex();
      const col = end ? ctrl ? used.col : s.getColumnCount() - 1 : 0;
      this.selectTo(row, col, extend);
      // TASK 106: scroll to the END of the move, not to the active cell — with Shift+Ctrl+End the
      // active cell stays on the anchor but the trial still scrolls the new selection end into view.
      this.view.showCell(row, col); return true;
    };
    for (const [end, key] of [[false, 36], [true, 35]] as const) for (const ctrl of [false, true]) for (const extend of [false, true]) {
      const name = `${extend ? 'selection' : 'navigation'}${ctrl ? end ? 'Last' : 'First' : end ? 'End' : 'Home'}`;
      if (name === 'navigationLast') cm.register(name, { execute: () => endpoint(true, true, false) });
      else cm.register(name, { execute: () => endpoint(end, ctrl, extend) }, key, ctrl, extend);
    }
    // Ctrl+End -> last cell of the used range (the trial's keyboard behaviour).
    cm.register('navigationLastCell', { execute: () => endpoint(true, true, false, true) }, 35, true);
    for (const [down, key] of [[false, 33], [true, 34]] as const) for (const extend of [false, true]) {
      const name = `${extend ? 'selection' : 'navigation'}Page${down ? 'Down' : 'Up'}`;
      cm.register(name, { execute: () => { this.pageScroll(down ? 1 : -1, extend); return true; } }, key, false, extend);
    }
    for (const [name, dr, dc] of [['moveToNextCellThenControl', 0, 1], ['moveToPreviousCellThenControl', 0, -1]] as const) cm.register(name, { execute: () => { this.navigate(dr, dc); return name === 'moveToPreviousCellThenControl' ? { ignoreCancelDefault: true } : true; } }); // trial values (probe `cmd:isolated`)
    cm.register('commitInput', { execute: () => (this.isEditing ? this.endEdit() : false) }); // trial: false when nothing is being edited
    cm.register('cancelInput', { execute: () => { if (this.isEditing) this.endEdit(true); return undefined; } }); // trial: null on a fresh workbook
    // TASK 110 (trial, Mac-simulated, Cmd+A from C3 of an A1:F5 block): the first press selects the
    // CURRENT REGION ([0,0,5,6]), the second the WHOLE SHEET ([-1,-1,200,20]) and the third the
    // region again — Excel's Ctrl+A cycle. Ours used to jump straight to the whole sheet.
    cm.register('selectAll', { execute: () => { this.selectAllCycle(); return true; } }, 65, true);
    // TASK 103 (official keyboard battery): Shift+Space makes the last selection whole-row and
    // Ctrl+Space whole-column, keeping the active cell. If the other axis is already whole the
    // selection becomes the whole sheet (Ctrl+Space on a whole row, Shift+Space on a whole column).
    const spaceSelect = (rowAxis: boolean): boolean => {
      const s = this.view.sheet!; const ranges = s.getSelections(); const last = ranges.at(-1); if (!last) return true;
      const range = rowAxis
        ? new Range(last.row, -1, last.row < 0 ? s.getRowCount() : last.rowCount, s.getColumnCount())
        : new Range(-1, last.col, s.getRowCount(), last.col < 0 ? s.getColumnCount() : last.colCount);
      s._setUserSelections([...ranges.slice(0, -1), range], s.getActiveRowIndex(), s.getActiveColumnIndex());
      return true;
    };
    cm.register('selectRow', { execute: () => spaceSelect(true) }, 32, false, true);
    cm.register('selectColumn', { execute: () => spaceSelect(false) }, 32, true);
    cm.register('navigationNextSheet', { execute: () => { const wb = this.view.workbook, index = wb.getActiveSheetIndex(); if (index >= wb.getSheetCount() - 1) return undefined; wb.setActiveSheetIndex(index + 1); return true; } }, 34, true);
    cm.register('navigationPreviousSheet', { execute: () => { const wb = this.view.workbook, index = wb.getActiveSheetIndex(); if (index <= 0) return undefined; wb.setActiveSheetIndex(index - 1); return true; } }, 33, true);

    for (const [key, dr, dc, direction] of [[37, 0, -1, 'Left'], [38, -1, 0, 'Up'], [39, 0, 1, 'Right'], [40, 1, 0, 'Down']] as const) {
      cm.register(`selection${direction}`, { execute: () => { this.navigate(dr, dc, true); return true; } }, key, false, true);
      /* TASK 110 (trial, measured keyboard AND API): the Ctrl+Arrow KEY is the data-edge jump
       * (edgeJump above), while the official COMMANDS navigationHome2/navigationEnd2/navigationTop/
       * navigationBottom move to the row/column edge (trial: cm.execute({cmd:'navigationEnd2'}) from
       * (2,0) lands at (2,19), not on the data edge). Our own chord commands used to override those
       * official names with the keyboard semantics, so the API drifted; the official names now keep
       * their command-constants implementation and the chords run the `*Edge` commands. */
    }
  }
  /**
   * TASK 110 Cmd/Ctrl+A "current region" cycle, measured on the trial (Mac-simulated page, fresh
   * sheets, API-driven selection state). Three-state machine keyed on the CURRENT selection:
   *  - selection == whole sheet  -> select the current region (or the single active cell when the
   *    region itself covers the whole sheet: the trial toggles all-cells <-> active cell);
   *  - selection == the region   -> select the whole sheet;
   *  - anything else (a single cell, a foreign block) -> select the region (whole sheet when the
   *    active cell has no data in any of the four directions).
   * Region semantics (all trial measurements reproduced by `test/select-all-region.test.ts`):
   * a filled active cell grows its rectangle outward while the next band (checked one row/column
   * wide, extended by one cell at the corners so diagonally touching blocks bridge, like Excel)
   * contains any non-empty cell. An EMPTY active cell scans its own row/column in all four
   * directions for the first non-empty cell; every hit grows its own region and the result is the
   * bounding rectangle of those regions plus the active cell itself; no hit means the whole sheet.
   */
  private selectAllCycle(): void {
    const s = this.view.sheet!;
    const rows = s.getRowCount(), cols = s.getColumnCount();
    const isWhole = (r: Range): boolean => r.row <= 0 && r.col <= 0 && (r.rowCount < 0 || r.rowCount >= rows) && (r.colCount < 0 || r.colCount >= cols);
    let region = this.currentRegion(s.getActiveRowIndex(), s.getActiveColumnIndex());
    // An empty sheet: Ctrl+A goes to the whole sheet at once (TASK 112). An empty active cell away from data also goes to the
    // whole sheet first (TASK 110; re-checked by the supervisor on the official page: D4 empty, data in A1:B2 -> [-1,-1,200,20]).
    if (s._usedRange().row < 0) region = new Range(-1, -1, -1, -1);
    const regionWhole = isWhole(region);
    // The official reports a whole-sheet selection as [-1, -1, rowCount, colCount] (measured: [-1,-1,200,20]).
    if (regionWhole) region = new Range(-1, -1, rows, cols);
    const sels = s.getSelections();
    const wholeSelected = sels.length === 1 && isWhole(sels[0]);
    // The trial's Cmd+A cycle NEVER moves the active cell (probe: active stays put through
    // whole-sheet selections). _userSetSelection snaps the active to the selection origin, so
    // every write here goes through _setUserSelections with an explicit active.
    const activeRow = s.getActiveRowIndex(), activeCol = s.getActiveColumnIndex();
    const apply = (ranges: Range[]): void => { s._setUserSelections(ranges, activeRow, activeCol); };
    if (wholeSelected) {
      if (regionWhole) apply([new Range(activeRow, activeCol, 1, 1)]);
      else apply([new Range(region.row, region.col, region.rowCount, region.colCount)]);
      return;
    }
    const one = sels.length === 1 ? sels[0] : undefined;
    const matchesRegion = !!one && !regionWhole && one.row === region.row && one.col === region.col && one.rowCount === region.rowCount && one.colCount === region.colCount;
    if (matchesRegion) apply([new Range(-1, -1, rows, cols)]);
    else apply([new Range(region.row, region.col, region.rowCount, region.colCount)]);
  }
  /** The trial's "current region" rectangle around (row, col); see selectAllCycle for the rules. */
  private currentRegion(row: number, col: number): Range {
    const s = this.view.sheet!;
    const rows = s.getRowCount(), cols = s.getColumnCount();
    const filled = (r: number, c: number): boolean => {
      if (r < 0 || c < 0 || r >= rows || c >= cols) return false;
      const value = s.getValue(r, c);
      if (!(value === null || value === undefined || value === '')) return true;
      const formula = s.getFormula(r, c);
      return !(formula === null || formula === undefined || formula === '');
    };
    const grow = (startR: number, startC: number): [number, number, number, number] => {
      let r0 = startR, r1 = startR, c0 = startC, c1 = startC;
      for (;;) {
        let changed = false;
        if (r0 > 0) { const band = r0 - 1; for (let c = Math.max(0, c0 - 1); c <= Math.min(cols - 1, c1 + 1); c++) if (filled(band, c)) { r0 = band; changed = true; break; } }
        if (r1 < rows - 1) { const band = r1 + 1; for (let c = Math.max(0, c0 - 1); c <= Math.min(cols - 1, c1 + 1); c++) if (filled(band, c)) { r1 = band; changed = true; break; } }
        if (c0 > 0) { const band = c0 - 1; for (let r = Math.max(0, r0 - 1); r <= Math.min(rows - 1, r1 + 1); r++) if (filled(r, band)) { c0 = band; changed = true; break; } }
        if (c1 < cols - 1) { const band = c1 + 1; for (let r = Math.max(0, r0 - 1); r <= Math.min(rows - 1, r1 + 1); r++) if (filled(r, band)) { c1 = band; changed = true; break; } }
        if (!changed) break;
      }
      return [r0, r1, c0, c1];
    };
    if (filled(row, col)) { const [r0, r1, c0, c1] = grow(row, col); return new Range(r0, c0, r1 - r0 + 1, c1 - c0 + 1); }
    const anchors: [number, number][] = [];
    for (let r = row - 1; r >= 0; r--) if (filled(r, col)) { anchors.push([r, col]); break; }
    for (let r = row + 1; r < rows; r++) if (filled(r, col)) { anchors.push([r, col]); break; }
    for (let c = col - 1; c >= 0; c--) if (filled(row, c)) { anchors.push([row, c]); break; }
    for (let c = col + 1; c < cols; c++) if (filled(row, c)) { anchors.push([row, c]); break; }
    if (!anchors.length) return new Range(0, 0, rows, cols);
    let r0 = row, r1 = row, c0 = col, c1 = col;
    for (const [ar, ac] of anchors) {
      const [a0, a1, b0, b1] = grow(ar, ac);
      r0 = Math.min(r0, a0); r1 = Math.max(r1, a1); c0 = Math.min(c0, b0); c1 = Math.max(c1, b1);
    }
    return new Range(r0, c0, r1 - r0 + 1, c1 - c0 + 1);
  }
  /** TASK 110 trial behaviour of the date chord: type today's m/d/yyyy into the cell editor. */
  private insertDateChord(): void {
    const now = new Date();
    this.startEdit(false, `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`);
  }
  startEdit(selectAll = false, defaultText?: string): void {
    const s = this.view.sheet;
    this.closeValidationDropdown();
    const editRow = s?.getActiveRowIndex() ?? 0, editCol = s?.getActiveColumnIndex() ?? 0;
    if (!s || this.editing || !s._isEditableCell(editRow, editCol)) return;
    const row = editRow, col = editCol, info = { ...this.info({ row, col }), cancel: false };
    s._emit(Events.EditStarting, info); if (info.cancel) return;
    const editor = this.view.editor;
    this.editing = { sheet: s, row, col, oldValue: s.getValue(row, col), enter: defaultText !== undefined };
    this.pointReference = undefined;
    editor.value = defaultText ?? (s.getFormula(row, col) ? '=' + s.getFormula(row, col) : s.getValue(row, col) instanceof Date ? s.getText(row, col) : String(s.getValue(row, col) ?? ''));
    const mask = s.getActualStyle(row, col).mask as MaskOptions | undefined;
    if (mask?.pattern) editor.value = applyMask(editor.value, mask, true);
    editor.style.display = 'block'; this.positionEditor(); editor.focus();
    if (selectAll) editor.select(); else editor.setSelectionRange(editor.value.length, editor.value.length);
    s._emit('EditStarted', { ...this.info({ row, col }), editMode: defaultText === undefined ? 'Edit' : 'Enter' });
    s._emit(Events.EditChange, { sheet: s, sheetName: s.name(), row, col, editingText: editor.value });
    s._emit(Events.EditorStatusChanged, { sheet: s, sheetName: s.name(), oldStatus: 0, newStatus: 2 });
  }
  updateFromFormulaBar(value: string, input: HTMLElement, caret: number): void {
    if (!this.editing) return;
    this.formulaBar = input; this.view.editor.value = value; this.view.editor.setSelectionRange(caret, caret); this.positionEditor(); this.hints.close();
    const edit = this.editing; edit.sheet._emit(Events.EditChange, { sheet: edit.sheet, sheetName: edit.sheet.name(), row: edit.row, col: edit.col, editingText: value });
  }
  positionEditor(): void {
    if (!this.editing) return;
    const { row, col, sheet } = this.editing;
    this.view.editor.style.opacity = sheet === this.view.sheet ? '1' : '0';
    const rect = this.view.cellRect(row, col), style = sheet.getActualStyle(row, col), editor = this.view.editor;
    // Style.cellPadding insets the editor exactly like the painted text (task 62).
    const insets = parseInsets(style.cellPadding);
    const box = applyInsets(rect, insets, this.view.zoom);
    const ctx = this.view.context; ctx.save(); ctx.font = this.view.font(style);
    const softLines = editor.value.split('\n');
    const measured = Math.max(...softLines.map(line => ctx.measureText(line).width));
    // Trial editor sizing (task 56 probe `.probe/t56/probe-t56-editor.json`, cell 62x20):
    // inner width = max(cellWidth - 1, ceil(textWidth) + 1); inner height = max(cellHeight - 1,
    // textLines * 17) with wrapped lines counted at the box width.
    const boxWidth = style.wordWrap ? box.width - 1 : Math.min(this.view.viewWidth - box.x, Math.max(box.width - 1, Math.ceil(measured) + 1));
    const wrapped: string[] = [];
    if (style.wordWrap) {
      const limit = Math.max(1, boxWidth - 2 * this.view.zoom);
      for (const line of softLines) {
        let current = '';
        for (const word of line.split(' ')) {
          const candidate = current ? `${current} ${word}` : word;
          if (!current || ctx.measureText(candidate).width <= limit) current = candidate;
          else { wrapped.push(current); current = word; }
        }
        wrapped.push(current);
      }
    } else wrapped.push(...softLines);
    ctx.restore();
    const width = boxWidth;
    const height = Math.max(box.height - this.view.zoom, wrapped.length * 17 * this.view.zoom);
    if (!this.editorContainer) { this.editorContainer = document.createElement('div'); this.editorContainer.className = 'gc-cell-editor-container'; this.view.root.append(this.editorContainer); }
    Object.assign(this.editorContainer.style, { display: editor.style.display, left: `${rect.x - 2 + this.view.viewportX}px`, top: `${rect.y - 2 + this.view.viewportY}px`, width: `${width + 4}px`, height: `${height + 4}px`, background: String(style.backColor ?? 'white') });
    Object.assign(editor.style, { left: `${box.x + this.view.viewportX}px`, top: `${box.y + this.view.viewportY}px`, width: `${width}px`, height: `${height}px`, font: this.view.font(style), color: String(style.foreColor ?? '#243148'), caretColor: String(style.foreColor ?? '#243148'), background: 'transparent', textAlign: style.hAlign === 2 ? 'right' : style.hAlign === 1 ? 'center' : 'left', padding: '0px' });
    editor.scrollLeft = 0;
    this.renderFormulaOverlay();
  }
  private renderFormulaOverlay(): void {
    this.formulaLayer?.remove(); this.formulaLayer = undefined;
    for (const layer of this.referenceLayers) layer.remove(); this.referenceLayers = [];
    const editor = this.view.editor, edit = this.editing, text = editor.value;
    const foreColor = String(edit ? edit.sheet.getActualStyle(edit.row, edit.col).foreColor ?? '#243148' : '#243148');
    if (!edit || !text.startsWith('=')) { editor.style.color = foreColor; return; }
    if (edit.sheet !== this.view.sheet) {
      editor.style.color = foreColor;
      const point = this.pointReference;
      if (point && point.anchor.row >= 0 && point.anchor.col >= 0 && point.last.row >= 0 && point.last.col >= 0) this.drawReference(point.anchor, point.last, '#0000ff');
      return;
    }
    const sheet = edit.sheet, wb = this.view.workbook;
    const { segments, references } = colorFormula(text);
    const layer = document.createElement('div'); layer.className = 'opensheets-formula-color';
    Object.assign(layer.style, { position: 'absolute', zIndex: '4', boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'pre-wrap', pointerEvents: 'none', left: editor.style.left, top: editor.style.top, width: editor.style.width, height: editor.style.height, font: editor.style.font, textAlign: editor.style.textAlign, background: 'transparent', color: foreColor });
    for (const segment of segments) { const span = document.createElement('span'); span.textContent = segment.text; if (segment.color) span.style.color = segment.color; layer.append(span); }
    this.view.root.append(layer); this.formulaLayer = layer;
    editor.style.color = 'transparent';
    const point = this.pointReference;
    for (const reference of references) {
      let bounds = reference.col1 >= 0 ? reference : undefined;
      if (!bounds && /^[A-Za-z_][A-Za-z0-9_.]*$/.test(reference.text)) { // a defined name resolves through the model
        const name = sheet.getCustomName(reference.text) ?? wb.getCustomName(reference.text);
        const expression = name ? String((name as { getExpression?: () => unknown }).getExpression?.() ?? '') : '';
        const parsed = parseReference(expression.replace(/^=/, ''));
        if (parsed) bounds = { ...reference, ...parsed };
      }
      if (!bounds || (bounds.sheetName && bounds.sheetName !== sheet.name())) continue;
      if (bounds.row1 >= 0 && bounds.col1 >= 0 && bounds.row2 < sheet.getRowCount() && bounds.col2 < sheet.getColumnCount()) {
        // A reference created by the latest point gesture stays dashed until the text changes again.
        const dashed = !!point && point.start === reference.start && point.end === reference.start + reference.text.length;
        this.drawReference({ row: bounds.row1, col: bounds.col1 }, { row: bounds.row2, col: bounds.col2 }, reference.color, !dashed);
      }
    }
  }
  private drawReference(first: Cell, last: Cell, color: string, solid = false): void {
    const a = this.view.cellRect(Math.min(first.row, last.row), Math.min(first.col, last.col)), b = this.view.cellRect(Math.max(first.row, last.row), Math.max(first.col, last.col));
    const line = (direction: 'right' | 'bottom') => solid ? `linear-gradient(${color}, ${color})` : `repeating-linear-gradient(to ${direction}, ${color} 0 6px, transparent 6px 12px)`;
    const border = document.createElement('div'); Object.assign(border.style, { position: 'absolute', pointerEvents: 'none', zIndex: '3', boxSizing: 'border-box', backgroundImage: `${line('right')}, ${line('right')}, ${line('bottom')}, ${line('bottom')}, linear-gradient(${color}1a, ${color}1a)`, backgroundSize: '100% 2px, 100% 2px, 2px 100%, 2px 100%, calc(100% - 4px) calc(100% - 4px)', backgroundPosition: '1px 0, bottom left, left -1px, right -2px, 2px 2px', backgroundRepeat: 'no-repeat', left: `${a.x - 1 + this.view.viewportX}px`, top: `${a.y - 1 + this.view.viewportY}px`, width: `${b.x + b.width - a.x + 1}px`, height: `${b.y + b.height - a.y + 1}px` });
    for (const [horizontal, vertical] of [['left', 'top'], ['right', 'top'], ['left', 'bottom'], ['right', 'bottom']] as const) {
      const handle = document.createElement('div'); Object.assign(handle.style, { position: 'absolute', width: '5px', height: '5px', background: color, [horizontal]: '-1px', [vertical]: '-1px' }); border.append(handle);
    }
    this.view.root.append(border); this.referenceLayers.push(border);
  }
  endEdit(ignoreValueChange = false): boolean {
    const edit = this.editing; if (!edit) return true;
    const { sheet, row, col } = edit, text = this.view.editor.value;
    const info = { sheet, sheetName: sheet.name(), row, col, editor: this.view.editor, editingText: text, cancel: false, isCancel: ignoreValueChange };
    sheet._emit(Events.EditEnding, info); if (info.cancel && !ignoreValueChange) return false;
    if (!ignoreValueChange) {
      const value = text.startsWith('=') ? closeFormulaParentheses(text) : this.parseText(text, row, col);
      const options: CommandOptions = { cmd: 'editCell', sheetName: sheet.name(), row, col, newValue: value };
      try {
        const ok = this.view.workbook.commandManager().execute(options);
        // TASK 108: a Stop/Warning validation rejection keeps the editor open; the Designer
        // shows the alert and calls validationRetry()/validationCancel() afterwards.
        if (!ok && options._validationRejected) return false;
      } catch (error) { if (error instanceof FormulaParseError) return false; throw error; }
      if (text.startsWith('=')) sheet._emit(Events.UserFormulaEntered, { ...info, formula: text.slice(1) });
    }
    if (this.view.sheet !== sheet) this.view.workbook.setActiveSheet(sheet.name());
    this.view.editor.style.opacity = '1';
    this.hints.close(); this.formulaLayer?.remove(); this.formulaLayer = undefined; for (const layer of this.referenceLayers) layer.remove(); this.referenceLayers = []; this.editing = undefined; this.pointReference = undefined; this.formulaBar = undefined; this.view.editor.style.display = 'none'; if (this.editorContainer) this.editorContainer.style.display = 'none'; this.focusKeyboard();
    // The grid commits (Enter/Tab and the formula bar's commitFromFormulaBar) run without going
    // through sheet.endEdit(); return the sheet's editor status to `ready` here so isEditing()
    // reflects the closed editor.
    sheet.editorStatusValue = GC.Spread.Sheets.EditorStatus.ready;
    sheet._emit(Events.EditEnded, { ...info, newValue: sheet.getValue(row, col) });
    sheet._emit(Events.EditorStatusChanged, { sheet, sheetName: sheet.name(), oldStatus: 2, newStatus: 0 });
    this.view.a11yAnnounce(sheet); // TASK 130: after commit the official re-announces "cell X has value …, "
    this.view.schedule(); return true;
  }
  commitFromFormulaBar(): void { if (this.endEdit()) this.navigate(1, 0); }
  private parseText(text: string, row: number, col: number): unknown {
    const mask = this.view.sheet!.getActualStyle(row, col).mask as MaskOptions | undefined;
    if (mask?.pattern) return applyMask(text, mask);
    if (!text) return null;
    const format = this.view.sheet!.getFormatter(row, col);
    const formatter = format instanceof GeneralFormatter ? format : new GeneralFormatter(typeof format === 'string' ? format : 'General');
    return formatter.parse(text) ?? text;
  }
  /** The floating objects (chart/shape/picture/…) whose selection flag is set, with their owner. */
  private selectedFloatingObjects(): Array<{ owner: { all?: () => unknown[]; remove?: (name: string) => unknown }; object: { name?: () => unknown } }> {
    const sheet = this.view.sheet as unknown as Record<string, { all?: () => unknown[]; remove?: (name: string) => unknown } | undefined>;
    const found: Array<{ owner: { all?: () => unknown[]; remove?: (name: string) => unknown }; object: { name?: () => unknown } }> = [];
    for (const key of ['floatingObjects', 'pictures', 'shapes', 'charts', 'dataCharts']) {
      const owner = sheet[key];
      if (!owner) continue;
      for (const item of owner.all?.() ?? []) {
        const object = item as { isSelected?: () => boolean; name?: () => unknown };
        if (object?.isSelected?.() === true) found.push({ owner, object });
      }
    }
    return found;
  }

  /**
   * TASK 116 (measured on the trial, `?side=official`): with a floating object selected the
   * Delete key belongs to the OBJECT — it removes the selected chart/shape/picture and leaves
   * the selected cells untouched. The sheet host keeps the keyboard focus after a click, so the
   * routing must happen here as well as on the object element (features/floating-objects.ts).
   */
  private removeSelectedFloatingObjects(): boolean {
    const victims = this.selectedFloatingObjects();
    if (!victims.length) return false;
    for (const victim of victims) {
      try { victim.owner.remove?.(String(victim.object.name?.() ?? '')); } catch { /* already gone */ }
    }
    this.view.schedule();
    return true;
  }

  private keydown(event: KeyboardEvent): void {
    // Keys typed inside a comment overlay (thread card input, note editor) belong to that
    // editor; the grid must never run shortcuts/editing on them.
    if (this.commentUi.consumes(event.target)) return;
    if (event.key === 'Escape' && this.commentUi.isOpen() && !this.commentUi.consumes(event.target)) {
      this.commentUi.keydown(event);
      event.preventDefault();
      return;
    }
    if (event.isComposing) return;
    if (this.editing) {
      if (event.key === 'Escape') { event.preventDefault(); this.endEdit(true); return; }
      if (this.hints.key(event)) return;
      if (event.key === 'F2') { event.preventDefault(); this.editing.enter = !this.editing.enter; this.pointReference = undefined; return; }
      /* TASK 114 (it-IT): the numeric keypad's point key (key 'Decimal', code 'NumpadDecimal')
       * inserts the culture's decimal separator — ',' like Excel with an Italian locale — instead
       * of the '.' the layout would produce. */
      if ((event.key === 'Decimal' || event.code === 'NumpadDecimal') && !event.ctrlKey && !event.metaKey && !event.altKey && cellDecimalSeparator() !== '.') {
        event.preventDefault();
        const editor = this.view.editor;
        editor.setRangeText(cellDecimalSeparator(), editor.selectionStart, editor.selectionEnd, 'end');
        editor.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      const direction = ({ ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] } as Record<string, number[]>)[event.key];
      if (direction && this.editing.enter && this.canPoint()) {
        event.preventDefault(); const previous = this.pointReference;
        const base = previous?.last ?? { row: this.editing.row, col: this.editing.col };
        const sheet = this.view.sheet!; const next = { row: Math.max(0, Math.min(sheet.getRowCount() - 1, base.row + direction[0])), col: Math.max(0, Math.min(sheet.getColumnCount() - 1, base.col + direction[1])) };
        this.pointAt(event.shiftKey && previous ? previous.anchor : next, next); return;
      }
      if (event.key === 'Escape') { event.preventDefault(); this.endEdit(true); }
      else if ((event.key === 'Enter' && !event.altKey) || event.key === 'Tab') {
        event.preventDefault();
        const dr = event.key === 'Enter' ? (event.shiftKey ? -1 : 1) : 0;
        const dc = event.key === 'Tab' ? (event.shiftKey ? -1 : 1) : 0;
        if (this.endEdit() && !this.moveActiveInBlock(dr, dc)) this.navigate(dr, dc);
      } else if (event.key === 'Enter' && event.altKey) {
        event.preventDefault(); const editor = this.view.editor; editor.setRangeText('\n', editor.selectionStart, editor.selectionEnd, 'end');
      }
      return;
    }
    // TASK 116: a selected floating object owns the Delete key (the trial removes the object,
    // not the cells). Must run before the shortcut table, which maps Delete to clearing cells.
    if (event.key === 'Delete' && !event.ctrlKey && !event.metaKey && this.removeSelectedFloatingObjects()) { event.preventDefault(); return; }
    const cm = this.view.workbook.commandManager(), key = event.keyCode || ({ ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, F2: 113, Delete: 46, Tab: 9, Enter: 13 }[event.key] ?? event.key.toUpperCase().charCodeAt(0));
    /* TASK 107 (measured on the trial with navigator.platform='MacIntel', `.probe/t107`): the
     * trial maps the COMMAND modifier to the platform. On a Mac only Cmd fires — Ctrl+A leaves
     * the selection untouched and Ctrl+B is ignored; on Windows/Linux only Ctrl fires — Cmd+A
     * does nothing. A chord registered with an explicit meta flag is still matched exactly. */
    const mac = isMacPlatform();
    const commandModifier = mac ? (event.metaKey && !event.ctrlKey ? 1 : 0) : (event.ctrlKey && !event.metaKey ? 1 : 0);
    // TASK 110 (measured on the trial, Mac-simulated AND plain pages): a chord carrying the
    // FOREIGN platform modifier is ignored entirely — Cmd+Arrow / Cmd+A / Cmd+Shift+Arrow do
    // nothing on a Windows/Linux page, Ctrl+Arrow / Ctrl+A do nothing on a Mac page. Our lookup
    // used to strip the foreign modifier and match the PLAIN-registered command (Cmd+Down moved
    // the selection on Linux, Ctrl+Down moved it on the Mac-simulated page); the trial does not.
    const foreignModifier = mac ? (event.ctrlKey && !event.metaKey) : (event.metaKey && !event.ctrlKey);
    if (foreignModifier) return;
    /* TASK 116 (measured on `?side=official`): with a floating object (chart/shape/picture)
     * selected the trial's Ctrl+C / Ctrl+X / Ctrl+V touch NEITHER the cells nor the object —
     * Ctrl+C then Ctrl+V leaves every cell value and the chart's selection untouched. Ours used
     * to run the plain cell clipboard there (the paste overwrote the block and dropped the
     * chart selection). No preventDefault (TASK 110 rule: the native clipboard events must
     * still reach the OS); the native `copy`/`cut`/`paste` handlers are guarded the same way. */
    if (commandModifier === 1 && /^[cxv]$/i.test(String(event.key)) && this.selectedFloatingObjects().length) return;
    /* TASK 114 (Windows + Italian layout): AltGr arrives as ctrlKey+altKey. It must NEVER run a Ctrl
     * chord (Ctrl+E, Ctrl+D fill-down, Ctrl+Q, ...) and must instead insert the character it produces
     * (AltGr+ò '@', AltGr+à '#', AltGr+E '€', AltGr+[ '[', ...). The character itself arrives with the
     * keypress event (`pendingType` below), so this handler only has to abstain — and must NOT
     * preventDefault, which would cancel the keypress/input the character needs. */
    if (!mac && event.ctrlKey && event.altKey && !event.metaKey) {
      if (event.key.length === 1 && !this.isForeignEditable(event.target)) this.pendingType = event.key;
      return;
    }
    /* TASK 114: with an idle cell the keypad point key starts the edit already holding the
     * culture separator (see the editing branch above). */
    if ((event.key === 'Decimal' || event.code === 'NumpadDecimal') && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const decimal = cellDecimalSeparator();
      if (decimal !== '.') { event.preventDefault(); this.startEdit(false, decimal); return; }
    }
    const chord = [key, commandModifier, +event.shiftKey, +event.altKey, 0].join(':');
    const command = cm.shortcuts.get([key, mac ? 0 : commandModifier, +event.shiftKey, +event.altKey, mac ? commandModifier : 0].join(':')) ?? cm.shortcuts.get(chord);
    if (command) { event.preventDefault(); cm.execute({ cmd: command }); return; }
    const s = this.view.sheet; if (!s) return;
    const ctrl = commandModifier === 1;
    const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
    if (event.key === 'Escape') { this.clearCopy(); this.closeMenu(); this.closeValidationDropdown(); return; }
    // TASK 110 (trial keyboard battery, Cmd chords on the Mac-simulated page): the trial executes
    // clipboard keys as COMMANDS (its copy survives even when the browser never dispatches a native
    // ClipboardEvent — e.g. Cmd+C in a Linux-hosted browser). Ours relied on the native copy/cut/
    // paste events, which are only dispatched for the platform's own accelerator (Ctrl+C on
    // Windows/Linux, Cmd+C on macOS). Run the internal clipboard path for the platform-mapped chord
    // and preventDefault the keydown: Chrome then does NOT fire the duplicate native event, so each
    // chord acts exactly once. While editing, the key must reach the editor/sink (selection copy).
    if (commandModifier === 1 && !this.isEditing && !this.commentUi.consumes(document.activeElement)) {
      const letter = String(event.key || '').toLowerCase();
      // Supervisor fix at the TASK 110 merge: never preventDefault these chords. On real Windows/macOS
      // browsers the native copy/paste events must still fire, or Ctrl+C would not reach the OS clipboard
      // (no paste into Excel) and Ctrl+V would paste a stale internal copy instead of what the user just
      // copied elsewhere. The internal path still runs for copy/cut (the native copy event then only fills
      // the OS clipboard, see copy()), and paste falls back to the internal clipboard only when no native
      // paste event arrives (a Mac-simulated page on a Linux host, jsdom).
      if (letter === 'c' || letter === 'x') { this._copySelection(letter === 'x'); this.keyCopyAt = performance.now(); return; }
      if (letter === 'v') {
        this.keyPastePending = true;
        setTimeout(() => {
          if (!this.keyPastePending) return;
          this.keyPastePending = false;
          if (this.clipboard) this.pasteValues(this.clipboard.values.map((row) => row.map((value) => String(value ?? ''))));
        }, 0);
        return;
      }
    }
    // TASK 110 (trial, real-keyboard probes on both pages): the DATE chord is
    // platform-mapped and its Shift flag FLIPS with the platform: Windows/Linux Ctrl+; inserts
    // (Ctrl+Shift+; is a no-op), macOS Cmd+Shift+; inserts (Cmd+; is a no-op). Insertion opens
    // the cell editor with today's date typed in; Enter commits a local-midnight Date and moves
    // the active cell down; Escape cancels. No time chord exists on either side.
    if ((key === 186 || event.key === ';') && commandModifier === 1) { event.preventDefault(); if (event.shiftKey === mac) this.insertDateChord(); return; }
    if (ctrl && event.key.toLowerCase() === 'a') { event.preventDefault(); this.selectAllCycle(); return; }
    if (event.key === 'Backspace') {
      event.preventDefault();
      // macOS has no Delete key: its "delete" is Backspace, and Excel for Mac clears EVERY selected cell with it (user report
      // 2026-11-23, MacBook). TASK 110 re-measured on the trial (Mac-simulated): Backspace on a SINGLE filled cell clears the
      // value outright (no edit), while the Windows/Linux trial starts an edit and keeps the value until commit — our own
      // Windows-path behaviour below matched the trial there, so only the Mac branch changes.
      const deleteCommand = cm.shortcuts.get('46:0:0:0:0');
      if (isMacPlatform() && deleteCommand) { cm.execute({ cmd: deleteCommand }); return; }
      this.startEdit(false, ''); return;
    }
    // TASK 114: printable keys no longer preventDefault on keydown — the browser has to be able to
    // run its dead-key composition (Italian `´`+`e` -> `é` produces NO keypress; plain characters do).
    // The actual insertion happens in `keypress`, so a dead accent never pre-fills the editor.
    if (event.key.length === 1 && plain && !this.isForeignEditable(event.target)) { this.pendingType = event.key; }
  }
  /** TASK 114: keystrokes that land in an overlay text field inside the grid root (filter-menu
   *  search, validation-list search, ...) belong to that field, not to the sheet. */
  private isForeignEditable(target: EventTarget | null): boolean {
    const element = target as HTMLElement | null;
    if (!element || element === this.keyboardSink || this.keyboardSink.contains(element)) return false;
    return element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.isContentEditable === true;
  }
  /** TASK 114: keypress is the "character typed" signal for an idle cell (see `keydown`). */
  private keypress(event: KeyboardEvent): void {
    if (this.editing) return;
    if (this.commentUi.consumes(event.target)) return;
    const typed = this.pendingType;
    this.pendingType = undefined;
    if (typed === undefined || event.defaultPrevented || this.idleComposition || this.isForeignEditable(event.target)) return;
    event.preventDefault();
    this.startEdit(false, typed);
  }
  /**
   * TASK 112 (Windows Ctrl+D / Ctrl+R): Excel fill semantics — Ctrl+D copies the TOP cell of
   * every selected column down over the block, Ctrl+R the LEFT cell of every selected row to
   * the right; formulas move relatively ($-references stay), styles come along. Measured on the
   * trial: B10 `=B2*2` + selection B10:B12 + Ctrl+D -> B11 `=B3*2`(180), B12 `=B4*2`(150).
   */
  private _fillSelection(vertical: boolean): void {
    const s = this.view.sheet!;
    const ranges = s.getSelections();
    const block = ranges[ranges.length - 1] as { row: number; col: number; rowCount: number; colCount: number } | undefined;
    if (!block || block.row < 0 || block.col < 0) return;
    const { row: r0, col: c0, rowCount: rn, colCount: cn } = block;
    if (rn < 1 || cn < 1) return;
    const wb = this.view.workbook;
    // TASK 112: the trial undoes a fill as ONE step (measured: one Ctrl+Z clears the whole filled
    // block), so the writes go through the range-snapshot transaction, not per-cell commands.
    wb.suspendPaint();
    this.undoableMutation('fillSelection', [new Range(r0, c0, rn, cn)], () => { try {
      if (vertical) for (let c = c0; c < c0 + cn; c++) {
        const f = s.getFormula(r0, c), v = s.getValue(r0, c), st = s.getStyle(r0, c);
        for (let r = r0 + 1; r < r0 + rn; r++) {
          if (f) s.setFormula(r, c, this._translateFormula(f, r - r0, 0));
          else if (v instanceof Date) s.setValue(r, c, new Date(v.getTime() + (r - r0) * 86400000));
          else s.setValue(r, c, v);
          if (st) s.setStyle(r, c, st instanceof Style ? st.clone() : st);
        }
      } else for (let r = r0; r < r0 + rn; r++) {
        const f = s.getFormula(r, c0), v = s.getValue(r, c0), st = s.getStyle(r, c0);
        for (let c = c0 + 1; c < c0 + cn; c++) {
          if (f) s.setFormula(r, c, this._translateFormula(f, 0, c - c0));
          else if (v instanceof Date) s.setValue(r, c, new Date(v.getTime() + (c - c0) * 86400000));
          else s.setValue(r, c, v);
          if (st) s.setStyle(r, c, st instanceof Style ? st.clone() : st);
        }
      }
    } finally { wb.resumePaint(); }
    });
  }
  private _translateFormula(formula: string, dr: number, dc: number): string {
    try { return astToText(translateRefs(parseFormula(formula), dr, dc)); } catch { return formula; }
  }
  /**
   * TASK 106: with a rectangular multi-cell selection and the active cell inside it, Enter/Tab move
   * the ACTIVE cell through the block (down/right, wrapping at the bottom to the next column, at the
   * right edge to the next row) while the block stays selected — the official's "move the selection
   * on Enter" behaviour. Returns false when there is no such block (single cell, whole row/column,
   * active outside the range or a diagonal move), so the caller falls back to a plain move.
   */
  private moveActiveInBlock(dr: number, dc: number): boolean {
    const s = this.view.sheet!;
    if (this.drag || (!!dr && !!dc)) return false;
    const ranges = s.getSelections(), block = ranges.at(-1);
    if (!block) return false;
    const r0 = block.row, c0 = block.col, rn = block.rowCount, cn = block.colCount;
    if (r0 < 0 || c0 < 0 || rn < 0 || cn < 0 || (rn <= 1 && cn <= 1)) return false;
    const r1 = r0 + rn - 1, c1 = c0 + cn - 1;
    const ar = s.getActiveRowIndex(), ac = s.getActiveColumnIndex();
    if (ar < r0 || ar > r1 || ac < c0 || ac > c1) return false;
    let nr = ar, nc = ac;
    if (dr) {
      nr = ar + dr;
      if (nr > r1 || nr < r0) { nc = ac + dr; nr = dr > 0 ? r0 : r1; }
      if (nc > c1) nc = c0; else if (nc < c0) nc = c1;
    } else {
      nc = ac + dc;
      if (nc > c1 || nc < c0) { nr = ar + dc; nc = dc > 0 ? c0 : c1; }
      if (nr > r1) nr = r0; else if (nr < r0) nr = r1;
    }
    s._setUserSelections([...ranges.slice(0, -1), new Range(r0, c0, rn, cn)], nr, nc);
    this.anchor = { row: nr, col: nc };
    this.view.showCell(nr, nc);
    return true;
  }
  /**
   * TASK 106: how many rows a PageUp/PageDown jumps. The trial jumps a WHOLE page — the number of
   * rows that fully fit in the scrolling viewport (measured at four window heights: 27 at 551 px
   * of row area, 15 at 311 px, 22 at 451 px, 37 at 751 px, all with 20 px rows, i.e. floor of
   * area/rowHeight; ours used `view.rows.length - 2`, one row short at every height). Counting
   * from the pane extent instead of the visible slots also keeps the jump a full page when the
   * sheet is scrolled so far that the bottom rows run out (trial: PageDown from top 189 of a
   * 200-row sheet still moves the viewport 27 rows).
   */
  private pageStep(): number {
    const s = this.view.sheet!;
    const axis = s._rowLayout();
    const first = s.frozenRowCount(), last = axis.count - s.frozenTrailingRowCount();
    const extent = this.view.visibleExtent(true);
    let used = 0, full = 0;
    for (let i = first; i < last; i++) {
      const size = axis.getSize(i);
      if (!size) continue;
      if (used + size > extent) break;
      used += size;
      full++;
    }
    // With frozen rows the trial still jumps a whole sheet page: measured 26 rows for 1, 5 and 10
    // frozen rows on the same 551 px row area — the unfrozen page (27) plus the frozen band,
    // minus one row. Without frozen rows nothing is added (27).
    return Math.max(1, full + (first > 0 ? first - 1 : 0));
  }
  /**
   * TASK 106: PageUp/PageDown like the trial: the active cell jumps `pageStep()` rows AND the
   * viewport scrolls by the same amount, so the active cell keeps its position on screen (ours
   * only made the new cell visible, which left it glued to the bottom edge). A page that does not
   * fully fit at the sheet edge is refused — nothing moves, not even the scroll (measured: with a
   * 27-row page, PageDown from row 189/199 and PageUp from row 10 on a 200-row sheet are no-ops).
   * With Shift the block grows by the same jump (Shift+PageDown from row 10 -> rows 10..37).
   */
  private pageScroll(direction: 1 | -1, extend: boolean): void {
    const s = this.view.sheet;
    if (!s) return;
    const step = this.pageStep();
    const last = s.getRowCount() - 1;
    const col = s.getActiveColumnIndex();
    const frozen = s.frozenRowCount();
    const top = this.view.rows.find((slot) => slot.index >= frozen)?.index ?? frozen;
    if (direction > 0) {
      const row = s.getActiveRowIndex() + step;
      if (row > last) return; // measured: PageDown from row 189/199 of a 200-row sheet does nothing
      this.selectTo(row, col, extend);
      this.view.showCell(Math.min(last, top + step), col, 0, 3);
      return;
    }
    if (s.getActiveRowIndex() - step < 0) return; // measured: PageUp from row 10 at the top does nothing
    // Up, the active cell only crosses the rows the page really shows: with the last row already
    // inside the viewport the blank rows below it do not count (measured on the trial: from
    // active 199/top 173 PageUp lands on 173 while the viewport still moves a full page to 146,
    // and from active 189/top 189 it lands on 179 = 189 - (199 - 189)). With Shift the trial
    // extends to the row the VIEWPORT moves to (active 100/top 73 -> rows 46..100, i.e. 73 - 27).
    const target = extend ? Math.max(frozen, top - step) : s.getActiveRowIndex() - Math.min(step, last - top);
    this.selectTo(target, col, extend);
    this.view.showCell(Math.max(frozen, top - step), col, 0, 3);
  }
  navigate(dr: number, dc: number, extend = false, edge = false): void {
    const s = this.view.sheet; if (!s) return;
    const ranges = s.getSelections(), previous = ranges.at(-1);
    // TASK 103 (official keyboard battery): a whole-axis selection extends along its own axis
    // (whole rows/whole columns, active cell stays on the anchor); the cross axis and a fully
    // whole selection are a no-op; a plain (non-extend) arrow collapses to one cell (handled below).
    if (extend && !edge && !this.drag && previous && (previous.row < 0 || previous.col < 0)) {
      const R = s.getRowCount(), C = s.getColumnCount();
      const ar = s.getActiveRowIndex(), ac = s.getActiveColumnIndex();
      if (previous.row < 0 && previous.col < 0) return;
      if (previous.col < 0 && dr) {
        const span = previous.rowCount < 0 ? R : previous.rowCount;
        const anchorRow = this.anchor && this.anchor.row >= previous.row && this.anchor.row < previous.row + span ? this.anchor.row : ar;
        const far = previous.row === anchorRow ? previous.row + span - 1 : previous.row;
        const next = Math.max(0, Math.min(R - 1, far + dr));
        const top = Math.min(anchorRow, next), bottom = Math.max(anchorRow, next);
        const others = ranges.length > 1 ? ranges.slice(0, -1) : [];
        s._setUserSelections([...others, new Range(top, -1, bottom - top + 1, C)], anchorRow, ac);
        this.view.showCell(anchorRow, ac); return;
      }
      if (previous.row < 0 && dc) {
        const span = previous.colCount < 0 ? C : previous.colCount;
        const anchorCol = this.anchor && this.anchor.col >= previous.col && this.anchor.col < previous.col + span ? this.anchor.col : ac;
        const far = previous.col === anchorCol ? previous.col + span - 1 : previous.col;
        const next = Math.max(0, Math.min(C - 1, far + dc));
        const left = Math.min(anchorCol, next), right = Math.max(anchorCol, next);
        const others = ranges.length > 1 ? ranges.slice(0, -1) : [];
        s._setUserSelections([...others, new Range(-1, left, R, right - left + 1)], ar, anchorCol);
        this.view.showCell(ar, anchorCol); return;
      }
      if ((previous.col < 0 && dc) || (previous.row < 0 && dr)) return;
    }
    let row = extend && previous && this.drag?.kind !== 'select' ? this.anchor.row === previous.row ? previous.row + previous.rowCount - 1 : previous.row : s.getActiveRowIndex();
    let col = extend && previous ? this.anchor.col === previous.col ? previous.col + previous.colCount - 1 : previous.col : s.getActiveColumnIndex();
    if (edge) {
      const limit = dr ? s.getRowCount() : s.getColumnCount(), direction = Math.sign(dr || dc);
      let index = dr ? row : col;
      const nonempty = (i: number) => s.getValue(dr ? i : row, dr ? col : i) != null;
      const initial = nonempty(index), next = index + direction;
      if (next >= 0 && next < limit) {
        const contiguous = initial && nonempty(next);
        index = next;
        while (index + direction >= 0 && index + direction < limit && (contiguous ? nonempty(index + direction) : !nonempty(index))) index += direction;
      }
      if (dr) row = index; else col = index;
    } else {
      const span = s.getSpan(row, col);
      row = span && dr ? dr > 0 ? span.row + span.rowCount : span.row - 1 : row + dr;
      col = span && dc ? dc > 0 ? span.col + span.colCount : span.col - 1 : col + dc;
    }
    row = Math.max(0, Math.min(s.getRowCount() - 1, row)); col = Math.max(0, Math.min(s.getColumnCount() - 1, col));
    const raxis = s._rowLayout(), caxis = s._columnLayout();
    while (row >= 0 && row < raxis.count && !raxis.getSize(row)) row += dr < 0 ? -1 : 1;
    while (col >= 0 && col < caxis.count && !caxis.getSize(col)) col += dc < 0 ? -1 : 1;
    if (row < 0 || row >= raxis.count || col < 0 || col >= caxis.count) return;
    this.selectTo(row, col, extend); this.view.showCell(row, col);
  }
  private selectTo(row: number, col: number, extend: boolean, multi = false): void {
    const s = this.view.sheet!;
    if (extend && !this.drag && !s.getSelections().some(range => range.contains(this.anchor.row, this.anchor.col))) this.anchor = { row: s.getActiveRowIndex(), col: s.getActiveColumnIndex() };
    if (!extend) {
      this.anchor = { row, col };
      if (multi && s.selectionPolicy() === 2) {
        const ranges = s.getSelections();
        const existing = ranges.findIndex(range => range.contains(row, col));
        if (existing >= 0 && this.view.workbook.options.allowUserDeselect && ranges.length > 1) ranges.splice(existing, 1);
        else ranges.push(new Range(row, col, 1, 1));
        s._setUserSelections(ranges, row, col);
      }
      else s._userSetActiveCell(row, col);
    } else {
      const range = new Range(Math.min(this.anchor.row, row), Math.min(this.anchor.col, col), Math.abs(row - this.anchor.row) + 1, Math.abs(col - this.anchor.col) + 1);
      // TASK 103 (official: ctrl-picked multi-selections survive a Shift+click — only the last
      // range (the anchor's) is replaced by the extended one).
      const selections = s.getSelections(); const others = selections.length > 1 ? selections.slice(0, -1) : [];
      s._setUserSelections([...others, range], this.anchor.row, this.anchor.col);
    }
    this.applySelectionUnit();
  }
  private applySelectionUnit(): void {
    const s = this.view.sheet!, unit = s.selectionUnit();
    if (unit === 1 || unit === 2) s._setUserSelections(s.getSelections().map(r => unit === 1 ? new Range(r.row, -1, r.rowCount < 0 ? s.getRowCount() : r.rowCount, s.getColumnCount()) : new Range(-1, r.col, s.getRowCount(), r.colCount < 0 ? s.getColumnCount() : r.colCount)), s.getActiveRowIndex(), s.getActiveColumnIndex());
  }
  private resizeHit(event: MouseEvent): { row: boolean; index: number; pixel: number } | undefined {
    if (!this.view.workbook.options.allowUserResize) return;
    const { x, y } = this.point(event), s = this.view.sheet!;
    if (y < this.view.headerHeight && x >= this.view.headerWidth) {
      // TASK 123 (grab-zone probe): the trial's column-header resize zone spans 10 CSS px around
      // the painted grid-line centre (boundary pixel e = colEnd−1 → centre e+0.5, ±4.5), and it
      // is identical at dpr 1 / 1.25 / 2 — a CSS-space rule, not device. Ours used ±3 around e.
      const col = this.view.cols.find(c => Math.abs(x - c.position - c.size + 0.5) <= 4.5);
      if (col && s.getColumnResizable(col.index)) return { row: false, index: col.index, pixel: x };
    }
    if (x < this.view.headerWidth && y >= this.view.headerHeight) {
      const row = this.view.rows.find(r => Math.abs(y - r.position - r.size + 0.5) <= 4.5);
      if (row && s.getRowResizable(row.index)) return { row: true, index: row.index, pixel: y };
    }
  }
  private handleHit(event: MouseEvent): 'fill' | 'move' | undefined {
    const s = this.view.sheet!, range = s.getSelections().at(-1); if (!range || range.row < 0 || range.col < 0) return;
    const rect = this.view.rangeRect(range), { x, y } = this.point(event);
    if (this.view.workbook.options.allowUserDragFill && Math.abs(x - rect.x - rect.width) <= 5 && Math.abs(y - rect.y - rect.height) <= 5) return 'fill';
    if (this.view.workbook.options.allowUserDragDrop && x >= rect.x - 3 && x <= rect.x + rect.width + 3 && y >= rect.y - 3 && y <= rect.y + rect.height + 3 && (Math.min(Math.abs(x - rect.x), Math.abs(x - rect.x - rect.width), Math.abs(y - rect.y), Math.abs(y - rect.y - rect.height)) <= 3)) return 'move';
  }
  private canPoint(): boolean {
    const editor = this.view.editor, point = this.pointReference;
    return !!this.editing && (referenceAllowed(editor.value, editor.selectionStart) || !!point && editor.selectionStart === point.end && editor.selectionEnd === point.end);
  }
  private pointAt(anchor: Cell, last: Cell, append = false): void {
    const editor = this.view.editor, previous = this.pointReference;
    let start = previous && !append ? previous.start : editor.selectionStart;
    let end = previous && !append ? previous.end : editor.selectionEnd;
    const address = (cell: Cell) => cell.row < 0 ? columnLabel(cell.col) : cell.col < 0 ? String(cell.row + 1) : `${columnLabel(cell.col)}${cell.row + 1}`;
    const first = address(anchor), second = address(last);
    const addressText = anchor.row < 0 || anchor.col < 0 || first !== second ? `${first}:${second}` : first;
    const target = this.view.sheet!, source = this.editing!.sheet, name = target.name();
    const sheetPrefix = target === source ? '' : `${/^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) ? name : "'" + name.replaceAll("'", "''") + "'"}!`;
    const reference = sheetPrefix + addressText;
    const prefix = append ? ',' : '';
    editor.value = insertReference(editor.value, start, end, prefix + reference);
    start += prefix.length; end = start + reference.length;
    this.pointReference = { start, end, anchor, last };
    editor.setSelectionRange(end, end); this.positionEditor(); this.hints.update(editor.value, end);
    const edit = this.editing!; edit.sheet._emit(Events.EditChange, { sheet: edit.sheet, sheetName: edit.sheet.name(), row: edit.row, col: edit.col, editingText: editor.value });
  }
  /**
   * Long-press on a touch pointer opens the workbook touch toolstrip
   * (`Events.TouchToolStripOpening` first; `handled: true` prevents the popup).
   * Threshold measured against the trial with real CDP touch events (probe
   * segment `touchreal`: no event at a 500 ms hold, event at a 900 ms hold).
   */
  private startTouchPress(x: number, y: number): void {
    this.cancelTouchPress();
    const timer = setTimeout(() => {
      this.touchPress = undefined;
      const strip = this.view.workbook.touchToolStrip;
      if (!strip) return;
      strip._paintOnTouch();
      const args = { x, y, handled: false };
      this.view.workbook._emit(Events.TouchToolStripOpening, args);
      if (!args.handled) strip.open(x, y);
    }, 700);
    this.touchPress = { x, y, timer };
  }
  private cancelTouchPress(): void {
    if (!this.touchPress) return;
    clearTimeout(this.touchPress.timer);
    this.touchPress = undefined;
  }
  private pointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    // Clicking anywhere on the sheet drops the selection of floating objects/pictures (official behavior).
    const clickedSheet = this.view.sheet;
    if (clickedSheet) for (const item of [...clickedSheet.floatingObjects.all(), ...clickedSheet.pictures.all(), ...(clickedSheet.shapes?.all() ?? [])]) if (item.isSelected()) item.isSelected(false);
    if (this.canPoint()) {
      const hit = this.hit(event);
      if (hit && (hit.row >= 0 || hit.col >= 0)) {
        event.preventDefault(); this.view.overlay.setPointerCapture(event.pointerId);
        this.pointAt(hit, hit, event.ctrlKey || event.metaKey); this.pointDragging = true; return;
      }
    }
    if (!this.endEdit()) return;
    this.closeMenu(); event.preventDefault(); this.focusKeyboard(); this.view.overlay.setPointerCapture(event.pointerId);
    {
      const gp = this.point(event);
      const ganttHit = this.ganttChartHit(gp.x, gp.y);
      if (ganttHit) {
        // Gantt chart part: the taskbar under the pointer takes the gesture (no grid selection).
        this.ganttDrag = { hit: ganttHit.hit, fromX: gp.x, fromY: gp.y };
        this.hideGanttTip();
        if (ganttHit.hit.zone === 'link') { ganttHit.api._chartPreview = { task: ganttHit.hit.task, x: gp.x, y: gp.y }; this.view.schedule(); }
        return;
      }
    }
    const hit = this.hit(event), s = this.view.sheet; if (!hit || !s) return;
    this.commentUi.commit(hit.row, hit.col);
    if (hit.row >= 0 && hit.col >= 0 && hit.sheetArea === 3) this.commentUi.reveal(hit.row, hit.col);
    const { x, y } = this.point(event);
    if (s instanceof TableSheet && hit.row >= 0 && hit.col >= 0) {
      const outline = s._hierarchyOutline(hit.row, hit.col);
      const col = this.view.cols.find(item => item.index === hit.col);
      const row = this.view.rows.find(item => item.index === hit.row);
      const top = row ? row.position + (row.size - 16 * this.view.zoom) / 2 : -1;
      if (outline?.hasChildren && col && x >= col.position + outline.offset * this.view.zoom
        && x < col.position + (outline.offset + 16) * this.view.zoom && y >= top && y < top + 16 * this.view.zoom) {
        s._toggleHierarchyOutline(hit.row);
        return;
      }
    }
    if (s instanceof TableSheet && hit.col >= 0 && (hit.row < 0 || s._groupRowHasOutline(hit.row, hit.col))
      && s._groupColumnHasOutline(hit.col)) {
      const col = this.view.cols.find(item => item.index === hit.col);
      const row = this.view.rows.find(item => item.index === hit.row);
      const top = hit.row < 0 ? (this.view.headerHeight - 16 * this.view.zoom) / 2
        : row ? row.position + (row.size - 16 * this.view.zoom) / 2 : -1;
      if (col && x >= col.position + 6 * this.view.zoom && x < col.position + 22 * this.view.zoom
        && y >= top && y < top + 16 * this.view.zoom) {
        s._toggleGroupOutline(hit.row, hit.col);
        return;
      }
    }
    if (s instanceof TableSheet && hit.row >= 0 && hit.col < 0) {
      const index = Math.floor((x / this.view.zoom - 2) / 18);
      const row = this.view.rows.find(item => item.index === hit.row);
      const top = row ? row.position + (row.size - 16 * this.view.zoom) / 2 : -1;
      const level = Math.floor((x / this.view.zoom - 14) / 32);
      if (level >= 0 && x >= (14 + level * 32) * this.view.zoom && x < (30 + level * 32) * this.view.zoom
        && y >= top && y < top + 16 * this.view.zoom && s._groupHeaderOutlineLevels(hit.row).includes(level)) {
        s._toggleGroupHeaderOutline(hit.row, level);
        return;
      }
      if (index >= 0 && s._executeRowAction(hit.row, index)) return;
    }
    const pressed = hit.row >= 0 && hit.col >= 0 ? this.cellButtonAt(hit.row, hit.col, x, y) : undefined;
    this.buttonPress = pressed ? { row: hit.row, col: hit.col, index: pressed.button.index } : undefined;
    // TASK 108: click on the in-cell dropdown arrow of a list-validated cell opens the item list.
    if (hit.row >= 0 && hit.col >= 0 && hit.sheetArea === 3 && this.validationDropdownAt(hit.row, hit.col, x, y)) {
      event.stopPropagation(); this.openValidationDropdown(hit.row, hit.col); return;
    }
    if (this.handleM4Hit(hit, x, y)) { event.stopPropagation(); return; }
    if (event.pointerType === 'touch') {
      this.touch = { x, y, moved: false };
      this.view.workbook.touchToolStrip?._paintOnTouch();
      this.startTouchPress(x, y);
    }
    const table = this.tableHandleHit(x, y);
    if (table) {
      const original = s.tables.findByName(table.name)?.range();
      if (original) { this.drag = { kind: 'resizeTable', start: hit, last: hit, range: original, original, initial: 0, startPixel: 0, table: table.name }; return; }
    }
    const resize = this.resizeHit(event);
    if (resize) {
      this.drag = { kind: resize.row ? 'resizeRow' : 'resizeCol', start: { row: resize.row ? resize.index : 0, col: resize.row ? 0 : resize.index }, range: new Range(), initial: (resize.row ? s.getRowHeight(resize.index) : s.getColumnWidth(resize.index)) ?? 0, startPixel: resize.pixel, last: hit }; return;
    }
    const kind = event.pointerType === 'touch' ? undefined : this.handleHit(event);
    if (kind) { this.drag = { kind, start: hit, range: s.getSelections().at(-1)!, initial: 0, startPixel: 0, last: hit }; return; }
    if (hit.row < 0 || hit.col < 0) {
      // Shift+click on a row/column header extends from the anchor (user report 2026-11-23: click row 2, Shift+click row 5
      // selected row 5 only). The active cell stays on the anchor, like a Shift+click on cells.
      // TASK 103 (designer battery, official answers): interaction whole-axis selections encode the untouched
      // axis as -1 and the selected extent as the sheet dimension ([1,-1,1,20], [-1,2,200,1], [-1,-1,200,20]);
      // a Ctrl+click on an already-selected whole row/column toggles that range off.
      const R = s.getRowCount(), C = s.getColumnCount();
      const axisRange = (row: number, col: number, rowCount: number, colCount: number): Range =>
        new Range(row, col, row < 0 ? R : rowCount, col < 0 ? C : colCount);
      const extend = event.shiftKey && this.anchor && (hit.row < 0) !== (hit.col < 0);
      if (extend) {
        const range = hit.col < 0
          ? axisRange(Math.min(this.anchor!.row, hit.row), -1, Math.abs(this.anchor!.row - hit.row) + 1, 1)
          : axisRange(-1, Math.min(this.anchor!.col, hit.col), 1, Math.abs(this.anchor!.col - hit.col) + 1);
        const keep = (event.ctrlKey || event.metaKey) && s.selectionPolicy() === 2 ? s.getSelections().slice(0, -1) : [];
        s._setUserSelections([...keep, range], this.anchor!.row, this.anchor!.col);
      } else {
        const range = axisRange(hit.row, hit.col, 1, 1);
        const ranges = (event.ctrlKey || event.metaKey) && s.selectionPolicy() === 2 ? s.getSelections() : [];
        if (ranges.length && (hit.col < 0 ? hit.row >= 0 : hit.row < 0)) {
          const idx = ranges.findIndex(r => hit.col < 0
            ? r.col < 0 && r.row >= 0 && hit.row >= r.row && hit.row < r.row + r.rowCount
            : r.row < 0 && r.col >= 0 && hit.col >= r.col && hit.col < r.col + r.colCount);
          if (idx >= 0 && this.view.workbook.options.allowUserDeselect && ranges.length > 1) {
            const dropped = ranges[idx];
            ranges.splice(idx, 1);
            let ar = s.getActiveRowIndex(), ac = s.getActiveColumnIndex();
            const inside = dropped.col < 0 ? ar >= dropped.row && ar < dropped.row + dropped.rowCount : ac >= dropped.col && ac < dropped.col + dropped.colCount;
            if (inside) { const last = ranges.at(-1)!; ar = last.col < 0 ? Math.max(0, last.row) : last.row < 0 ? 0 : last.row; ac = last.col < 0 ? 0 : Math.max(0, last.col); }
            s._setUserSelections(ranges, ar, ac);
            this.drag = { kind: 'select', start: hit, last: hit, range: s.getSelections().at(-1)!, initial: 0, startPixel: 0 };
            s._emit(Events.CellClick, { ...this.info(hit, hit.sheetArea), x, y });
            return;
          }
        }
        ranges.push(range);
        s._setUserSelections(ranges, Math.max(0, hit.row), Math.max(0, hit.col));
        this.anchor = { row: Math.max(0, hit.row), col: Math.max(0, hit.col) };
      }
    } else {
      const span = s.getSpan(hit.row, hit.col);
      this.selectTo(span?.row ?? hit.row, span?.col ?? hit.col, event.shiftKey, event.ctrlKey || event.metaKey);
      if (span) s._setUserSelections([span], span.row, span.col);
    }
    this.drag = { kind: 'select', start: hit, last: hit, range: s.getSelections().at(-1)!, initial: 0, startPixel: 0, extend: event.shiftKey };
    s._emit(Events.CellClick, { ...this.info(hit, hit.sheetArea), x, y });
  }
  private showMenu(x: number, y: number, items: [string, () => void][]): void {
    this.closeMenu();
    const menu = document.createElement('div');
    menu.className = 'gc-contextmenu gc-ui-contextmenu-container';
    menu.setAttribute('role', 'menu');
    Object.assign(menu.style, { left: `${Math.min(x, this.view.width - 180) + this.view.viewportX}px`, top: `${Math.min(y, this.view.height - 40 - items.length * 26) + this.view.viewportY}px` });
    for (const [label, action] of items) {
      const item = document.createElement('button');
      item.textContent = label;
      item.className = 'gc-contextmenu-menuitem gc-ui-contextmenu-menuitem gc-ui-contextmenu-menuitem-content gc-ui-contextmenu-text';
      item.setAttribute('role', 'menuitem');
      item.addEventListener('click', () => { this.closeMenu(); action(); this.view.schedule(); });
      menu.append(item);
    }
    this.view.root.append(menu);
    this.menu = menu;
  }
  /* ------------------------------------- in-cell list validation dropdown --- */

  /** TASK 108: True when the point is inside the dropdown arrow of a list-validated cell. */
  private validationDropdownAt(row: number, col: number, x: number, y: number): boolean {
    const sheet = this.view.sheet!;
    if (row !== sheet.getActiveRowIndex() || col !== sheet.getActiveColumnIndex()) return false;
    if (!hasValidationDropdown(sheet, row, col)) return false;
    const rect = validationDropdownRect(this.view.cellRect(row, col));
    return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
  }

  /** TASK 108 (official probe): the list popup hangs directly under the cell, cell-wide, one line per item. */
  private openValidationDropdown(row: number, col: number): void {
    this.closeValidationDropdown();
    const sheet = this.view.sheet!;
    const validator = sheet.getDataValidator(row, col) as { getValidList?: (evaluator: unknown, row: number, col: number) => unknown[] } | null;
    const items = (validator?.getValidList?.(sheet, row, col) ?? []).map((item) => String(item ?? '')).filter((text) => text !== '');
    if (!items.length) return;
    const rect = this.view.cellRect(row, col);
    const panel = document.createElement('div');
    panel.className = 'gc-validation-dropdown';
    panel.setAttribute('role', 'listbox');
    Object.assign(panel.style, { left: `${rect.x + this.view.viewportX}px`, top: `${rect.y + rect.height + this.view.viewportY}px`, width: `${rect.width}px` });
    const current = sheet.getText(row, col);
    for (const text of items) {
      const item = document.createElement('div');
      item.className = `gc-validation-dropdown-item${text === current ? ' gc-validation-dropdown-active' : ''}`;
      item.setAttribute('role', 'option');
      item.textContent = text;
      // The grid overlay must not swallow the gesture (pointer capture would end the popup).
      item.addEventListener('pointerdown', (event) => event.stopPropagation());
      item.addEventListener('click', (event) => {
        event.stopPropagation();
        this.closeValidationDropdown();
        this.applyValidationChoice(row, col, text);
      });
      panel.append(item);
    }
    this.view.root.append(panel);
    this.validationList = panel;
  }

  /** Pick a list item: the commit path of a typed value, so cell types and validators run as usual. */
  private applyValidationChoice(row: number, col: number, text: string): void {
    const sheet = this.view.sheet!;
    if (row !== sheet.getActiveRowIndex() || col !== sheet.getActiveColumnIndex()) sheet._userSetActiveCell(row, col);
    this.view.workbook.commandManager().execute({ cmd: 'editCell', sheetName: sheet.name(), row, col, newValue: this.parseText(text, row, col) });
    this.view.schedule();
  }

  closeValidationDropdown(): void { this.validationList?.remove(); this.validationList = undefined; }

  /** Alert dialog answer from the sheet layer (Designer): OK = stay in edit with the text selected. */
  validationRetry(): void {
    const edit = this.editing;
    if (!edit) return;
    this.view.editor.select(); this.view.editor.focus();
    // The formula bar lost focus with the dialog; replay the current text so it shows the edit again.
    edit.sheet._emit(Events.EditChange, { sheet: edit.sheet, sheetName: edit.sheet.name(), row: edit.row, col: edit.col, editingText: this.view.editor.value });
  }

  /** Alert dialog answer: Cancel = discard the typed text and close the editor (old value kept). */
  validationCancel(): void { if (this.editing) this.endEdit(true); }

  private itemIndexAt(rect: { x: number; width: number }, x: number, count: number): number {
    if (count <= 0) return 0;
    return Math.max(0, Math.min(count - 1, Math.floor(((x - rect.x) / Math.max(1, rect.width)) * count)));
  }
  private handleM4Hit(hit: { row: number; col: number }, x: number, y: number): boolean {
    const view = this.view, s = view.sheet!;
    const outline = view.outlineButtonHit(x, y);
    if (outline) {
      const model = outline.axis === 'row' ? s.rowOutlines : s.columnOutlines;
      model.setCollapsed(outline.index, !model.isCollapsed(outline.index));
      view.schedule();
      return true;
    }
    const filterHit = view.filterButtonHit(x, y);
    if (filterHit) {
      const filter = filterHit.kind === 'table'
        ? (filterHit.table as { rowFilter(): { sortColumn(c: number, asc: boolean): void; unfilter(c?: number): void; range: { col: number } | null } }).rowFilter()
        : s.rowFilter();
      if (filter && filter.range) {
        const relative = filterHit.col - filter.range.col;
        const cell = filterHit.kind === 'table' ? view.cellRect((filterHit.table as { headerIndex(): number }).headerIndex(), filterHit.col) : { x: view.cellRect(0, filterHit.col).x, y: 0, width: 0, height: view.headerHeight };
        this.openFilter(filter as RowFilterBase, relative, cell.x, cell.y + cell.height, filterHit.kind === 'table' ? s.getText((filterHit.table as { headerIndex(): number }).headerIndex(), filterHit.col) : String.fromCharCode(65 + filterHit.col));
      }
      return true;
    }
    if (hit.row < 0 || hit.col < 0) return false;
    const type = s.getCellType(hit.row, hit.col) as {
      typeName?: string;
      items?: () => unknown[];
      isThreeState?: () => boolean;
    } | null;
    const name = type?.typeName;
    if (!name || name === '1') {
      const hyperlink = s.getHyperlink(hit.row, hit.col) as { url?: string; target?: number } | null;
      if (hyperlink?.url) {
        window.open(hyperlink.url, hyperlink.target === 1 ? '_blank' : '_self');
        return true;
      }
      return false;
    }
    const value = s.getValue(hit.row, hit.col);
    if (name === '5') {
      const three = typeof type?.isThreeState === 'function' && type.isThreeState();
      s.setValue(hit.row, hit.col, value === true ? (three ? null : false) : value === false ? true : false);
      s._emit(Events.ValueChanged, { sheet: s, sheetName: s.name(), row: hit.row, col: hit.col, oldValue: value, newValue: s.getValue(hit.row, hit.col) });
      return true;
    }
    if (name === '8') {
      const hyperlink = s.getHyperlink(hit.row, hit.col) as { url?: string; target?: number } | null;
      const url = hyperlink?.url ?? (typeof value === 'string' && /^(https?:|mailto:|www\.)/.test(value) ? value : undefined);
      if (url) window.open(url, hyperlink?.target === 1 ? '_blank' : '_self');
      return true;
    }
    if (name === '7') {
      const items = type.items?.() ?? [];
      if (!items.length) return false;
      const rect = view.cellRect(hit.row, hit.col);
      const menuItems: [string, () => void][] = items.map((item) => {
        const record = item as { text?: string; value?: unknown };
        const text = String(record?.text ?? item);
        return [text, () => { s.setValue(hit.row, hit.col, record?.value ?? record?.text ?? item); s._emit(Events.ValueChanged, { sheet: s, sheetName: s.name(), row: hit.row, col: hit.col, oldValue: value, newValue: s.getValue(hit.row, hit.col) }); }];
      });
      this.showMenu(rect.x, rect.y + rect.height, menuItems);
      return true;
    }
    const items = type.items?.() ?? [];
    if (name === '12') {
      const rect = view.cellRect(hit.row, hit.col);
      const index = this.itemIndexAt(rect, x, items.length);
      const selected = (Array.isArray(value) ? value.map(String) : String(value ?? '').split(',').map((v) => v.trim())).filter(Boolean);
      const key = String(index);
      const text = String((items[index] as { text?: string })?.text ?? items[index] ?? '');
      const next = selected.includes(key) || selected.includes(text) ? selected.filter((v) => v !== key && v !== text) : [...selected, key];
      s.setValue(hit.row, hit.col, next);
      return true;
    }
    if (name === '11' || name === '13') {
      const rect = view.cellRect(hit.row, hit.col);
      const index = this.itemIndexAt(rect, x, items.length);
      const item = items[index] as { text?: string; value?: unknown };
      s.setValue(hit.row, hit.col, item?.value ?? item?.text ?? item ?? '');
      return true;
    }
    return false;
  }
  private pointerMove(event: PointerEvent): void {
    if (this.pointDragging && this.pointReference) { const hit = this.hit(event); if (hit) { const anchor = this.pointReference.anchor; const last = { row: anchor.row < 0 ? -1 : Math.max(0, hit.row), col: anchor.col < 0 ? -1 : Math.max(0, hit.col) }; this.pointAt(anchor, last); } return; }
    const { x, y } = this.point(event), s = this.view.sheet;
    if (!s) return;
    if (this.ganttDrag) {
      const gantt = this.ganttApi();
      if (gantt) {
        if (this.ganttDrag.hit.zone === 'link') { gantt._chartPreview = { task: this.ganttDrag.hit.task, x, y }; this.view.schedule(); }
        this.showGanttTip(this.ganttDrag.hit, x, y, true);
      }
      return;
    }
    if (this.touch) {
      if (Math.abs(x - this.touch.x) + Math.abs(y - this.touch.y) > 4) {
        this.cancelTouchPress();
        this.view.scroll((this.touch.y - y) / this.view.zoom, (this.touch.x - x) / this.view.zoom); this.touch = { x, y, moved: true }; this.drag = undefined;
      }
      return;
    }
    const drag = this.drag;
    if (!drag) {
      const ganttHit = this.ganttChartHit(x, y);
      if (ganttHit) {
        // Hovering the Gantt chart part: zone cursor + info tooltip, no grid hover.
        if (this.view.hoverCell) { this.view.hoverCell = undefined; this.view.schedule(); }
        this.view.overlay.style.cursor = ganttHit.api._ganttCursorFor(ganttHit.hit.zone);
        this.showGanttTip(ganttHit.hit, x, y);
        return;
      }
      this.hideGanttTip();
      const hoverHit = this.view.hitTest(x, y);
      const previousCell = this.view.hoverCell;
      this.view.hoverCell = hoverHit && hoverHit.sheetArea === 3 && hoverHit.row >= 0 && hoverHit.col >= 0
        ? { row: hoverHit.row, col: hoverHit.col } : undefined;
      if (s.cellStates._hasAny() && (previousCell?.row !== this.view.hoverCell?.row
        || previousCell?.col !== this.view.hoverCell?.col)) this.view.schedule();
      const hoverButton = hoverHit && hoverHit.row >= 0 && hoverHit.col >= 0 ? this.cellButtonAt(hoverHit.row, hoverHit.col, x, y) : undefined;
      const previousHover = this.view.hoverButton;
      this.view.hoverButton = hoverButton ? { row: hoverHit!.row, col: hoverHit!.col, index: hoverButton.button.index } : undefined;
      const changed = (!!this.view.hoverButton !== !!previousHover) || (this.view.hoverButton && previousHover && (this.view.hoverButton.row !== previousHover.row || this.view.hoverButton.col !== previousHover.col || this.view.hoverButton.index !== previousHover.index));
      if (changed) this.view.schedule();
      this.view.overlay.style.cursor = hoverButton ? 'pointer' : this.tableHandleHit(x, y) ? 'se-resize' : this.resizeHit(event) ? this.resizeHit(event)!.row ? 'row-resize' : 'col-resize' : this.handleHit(event) === 'fill' ? 'crosshair' : this.handleHit(event) === 'move' ? 'move' : 'default'; // the official shows the plain arrow over cells and headers (measured), not the Excel-style cell cross
      const hit = this.view.hitTest(x, y); if (hit && hit.row >= 0 && hit.col >= 0 && hit.sheetArea === 3) this.commentUi.hover(hit.row, hit.col); else this.commentUi.hoverOut(); return;
    }
    if (drag.kind === 'resizeRow' || drag.kind === 'resizeCol') {
      const row = drag.kind === 'resizeRow', index = row ? drag.start.row : drag.start.col;
      // TASK 123 (resize-drag probe): the trial drags the EDGE with the POINTER (new size =
      // pointer − axisStart, clamped by the min size), not a delta from the grab offset — a
      // grab 4 px left of the boundary ends with the column 4 px narrower than a delta drag.
      const slot = (row ? this.view.rows : this.view.cols).find(r => r.index === index);
      const size = Math.max(0, Math.round(slot ? ((row ? y : x) - slot.position) / this.view.zoom : drag.initial));
      const info = { ...this.info(drag.start), [row ? 'rowList' : 'colList']: [index], header: false, newSize: size, cancel: false };
      s._emit(row ? Events.RowHeightChanging : Events.ColumnWidthChanging, info);
      if (!info.cancel) { if (row) s.setRowHeight(index, size); else s.setColumnWidth(index, size); }
      if (this.view.workbook.options.showResizeTip) this.view.overlay.title = row ? ltext('status.heightTip', 'Height: {0} pixels', Math.round(size)) : ltext('status.widthTip', 'Width: {0} pixels', Math.round(size));
      return;
    }
    if (y > this.view.viewHeight - 10) this.view.scroll(20, 0); else if (y < this.view.headerHeight) this.view.scroll(-20, 0);
    if (x > this.view.viewWidth - 10) this.view.scroll(0, 20); else if (x < this.view.headerWidth) this.view.scroll(0, -20);
    const hit = this.view.hitTest(Math.max(0, Math.min(this.view.viewWidth - 1, x)), Math.max(0, Math.min(this.view.viewHeight - 1, y)));
    if (!hit) return;
    drag.last = { row: Math.max(0, hit.row), col: Math.max(0, hit.col) };
    if (drag.kind === 'resizeTable' && drag.original) {
      const o = drag.original;
      const next = new Range(o.row, o.col, Math.max(1, drag.last.row - o.row + 1), Math.max(1, drag.last.col - o.col + 1));
      if (!next.equals(drag.range)) { s.tables.resize(String(drag.table), next); drag.range = next; }
      return;
    }
    if (drag.kind === 'select') {
      if (s.selectionPolicy() === 0) return;
      // TASK 103 (official drag battery): a Shift+drag extends between the anchor and the current
      // pointer position; a plain drag runs from the press point. Whole-axis semantics from the
      // press point (header press keeps whole rows/columns; corner press keeps select-all).
      const R = s.getRowCount(), C = s.getColumnCount();
      const anchor = drag.extend && this.anchor ? this.anchor : drag.start;
      let range: Range;
      if (drag.start.row < 0 && drag.start.col < 0) range = new Range(-1, -1, R, C);
      else if (drag.start.col < 0) { const a = Math.min(anchor.row, drag.last.row), b = Math.max(anchor.row, drag.last.row); range = new Range(a, -1, b - a + 1, C); }
      else if (drag.start.row < 0) { const a = Math.min(anchor.col, drag.last.col), b = Math.max(anchor.col, drag.last.col); range = new Range(-1, a, R, b - a + 1); }
      else range = new Range(Math.min(anchor.row, drag.last.row), Math.min(anchor.col, drag.last.col), Math.abs(drag.last.row - anchor.row) + 1, Math.abs(drag.last.col - anchor.col) + 1);
      const before = s.getSelections(); if (before.length > 1) before.pop(); else before.length = 0;
      s._setUserSelections([...before, range], this.anchor.row, this.anchor.col); this.applySelectionUnit();
    }
  }
  // ---------------------------------------------------------------------------
  // Gantt chart-part pointer helpers (structural API so `interaction.ts` stays free
  // of a gantt import cycle).
  // ---------------------------------------------------------------------------
  private ganttApi(): GanttChartApi | undefined {
    const s = this.view.sheet as unknown as Partial<GanttChartApi> | undefined;
    return s && typeof s._ganttChartHit === 'function' ? s as GanttChartApi : undefined;
  }
  private ganttChartHit(x: number, y: number): { api: GanttChartApi; hit: GanttHit } | undefined {
    const api = this.ganttApi();
    const hit = api?._ganttChartHit(x, y);
    return api && hit ? { api, hit } : undefined;
  }
  private showGanttTip(hit: GanttHit, x: number, y: number, dragging = false): void {
    const api = this.ganttApi();
    if (!api) return;
    const lines = api._ganttTipLines(hit, x, y, dragging);
    if (!lines.length) { this.hideGanttTip(); return; }
    if (!this.ganttTipEl) {
      const tip = document.createElement('div');
      tip.style.cssText = 'position:absolute;z-index:30;background:#fff;border:1px solid #d0d0d0;'
        + 'box-shadow:1px 2px 3px rgba(0,0,0,0.2);font:12.8px Calibri;color:#000;padding:3px 8px;'
        + 'pointer-events:none;white-space:nowrap';
      this.view.root.appendChild(tip);
      this.ganttTipEl = tip;
    }
    this.ganttTipEl.replaceChildren(...lines.map(line => { const d = document.createElement('div'); d.textContent = line; return d; }));
    const rect = this.view.overlay.getBoundingClientRect();
    const rootRect = this.view.root.getBoundingClientRect();
    const w = this.ganttTipEl.offsetWidth;
    const h = this.ganttTipEl.offsetHeight;
    this.ganttTipEl.style.left = `${Math.max(2, Math.min(rect.left - rootRect.left + x + 12, rootRect.width - w - 4))}px`;
    this.ganttTipEl.style.top = `${Math.max(2, Math.min(rect.top - rootRect.top + y - h / 2, rootRect.height - h - 4))}px`;
  }
  private hideGanttTip(): void {
    this.ganttTipEl?.remove();
    this.ganttTipEl = undefined;
  }
  private pointerUp(event: PointerEvent): void {
    if (this.pointDragging) { this.pointDragging = false; (this.formulaBar ?? this.view.editor).focus(); return; }
    if (this.ganttDrag) {
      const { hit, fromX } = this.ganttDrag;
      this.ganttDrag = undefined;
      const gantt = this.ganttApi();
      if (gantt) {
        if (hit.zone === 'link') { gantt._chartPreview = undefined; this.view.schedule(); }
        const { x, y } = this.point(event);
        gantt._applyGanttDrag(hit, fromX, x, y);
      }
      this.hideGanttTip();
      return;
    }
    const press = this.buttonPress;
    if (press) {
      this.buttonPress = undefined;
      const { x, y } = this.point(event);
      const over = hitButton(this.view.cellButtons(press.row, press.col), x, y);
      if (over && over.button.index === press.index) this.activateCellButton(press.row, press.col, press.index);
    }
    const drag = this.drag; this.drag = undefined; this.touch = undefined; this.cancelTouchPress();
    if (!drag) return;
    if (drag.kind === 'resizeRow' || drag.kind === 'resizeCol') {
      const s = this.view.sheet!, row = drag.kind === 'resizeRow', index = row ? drag.start.row : drag.start.col;
      const next = (row ? s.getRowHeight(index) : s.getColumnWidth(index)) ?? 0;
      this.recordResize(row, index, drag.initial, next);
    } else if (drag.kind === 'fill') this.fill(drag.range, drag.last, event.ctrlKey);
    else if (drag.kind === 'move') this.move(drag.range, drag.last.row - drag.start.row, drag.last.col - drag.start.col);
    else if (drag.kind === 'resizeTable' && drag.original && !drag.original.equals(drag.range)) this.recordTableResize(String(drag.table), drag.original, drag.range);
    this.view.overlay.title = '';
  }
  /** Pointer position over a table resize handle (drawn by the renderer). */
  private tableHandleHit(x: number, y: number): { name: string } | null {
    for (const handle of this.view._tableHandles) {
      if (x >= handle.x - 3 && x <= handle.x + handle.size + 3 && y >= handle.y - 3 && y <= handle.y + handle.size + 3) return handle;
    }
    return null;
  }
  private recordTableResize(name: string, previous: Range, next: Range): void {
    const s = this.view.sheet!;
    let first = true;
    this.view.workbook.commandManager().register('_userTableResize', { canUndo: true, execute: (_ctx, _options, undo) => {
      if (first) { first = false; return true; }
      const table = s.tables.findByName(name);
      if (!table) return true;
      table._resize(undo ? previous : next);
      s._invalidate();
      return true;
    } });
    this.view.workbook.commandManager().execute({ cmd: '_userTableResize' });
  }
  private recordResize(row: boolean, index: number, previous: number, next: number): void {
    if (previous === next) return;
    const s = this.view.sheet!, event = row ? Events.RowHeightChanged : Events.ColumnWidthChanged;
    const info = { sheet: s, sheetName: s.name(), [row ? 'rowList' : 'colList']: [index], header: false };
    s._emit(event, info);
    let first = true;
    this.view.workbook.commandManager().register('_userResize', { canUndo: true, execute: (_ctx, _options, undo) => {
      if (first) { first = false; return true; }
      if (row) s.setRowHeight(index, undo ? previous : next); else s.setColumnWidth(index, undo ? previous : next);
      s._emit(event, info); return true;
    } });
    this.view.workbook.commandManager().execute({ cmd: '_userResize' });
  }
  private doubleClick(event: MouseEvent): void {
    const resize = this.resizeHit(event), s = this.view.sheet!;
    if (resize) {
      const info = { sheet: s, sheetName: s.name(), [resize.row ? 'rowList' : 'colList']: [resize.index], header: false, cancel: false };
      s._emit(resize.row ? Events.RowHeightChanging : Events.ColumnWidthChanging, info); if (info.cancel) return;
      const before = (resize.row ? s.getRowHeight(resize.index) : s.getColumnWidth(resize.index)) ?? 0;
      if (resize.row) s.autoFitRow(resize.index); else s.autoFitColumn(resize.index);
      this.recordResize(resize.row, resize.index, before, (resize.row ? s.getRowHeight(resize.index) : s.getColumnWidth(resize.index)) ?? 0); return;
    }
    if (this.handleHit(event) === 'fill') { this.doubleClickFill(); return; }
    const hit = this.hit(event); if (!hit) return;
    s._emit(Events.CellDoubleClick, this.info(hit, hit.sheetArea));
    if (hit.row >= 0 && hit.col >= 0) { s._userSetActiveCell(hit.row, hit.col); this.startEdit(); }
  }
  /**
   * TASK 106: double-clicking the fill handle extends the selection's values down to the last row of
   * the contiguous data in the adjacent (right, then left) column — Excel / the official's behaviour
   * (measured: G7="X" with H7:H10 filled -> double-click fills G7:G10).
   */
  private doubleClickFill(): void {
    const s = this.view.sheet!;
    const range = s.getSelections().at(-1);
    if (!range || range.row < 0 || range.col < 0) return;
    const R = s.getRowCount(), C = s.getColumnCount();
    const r0 = range.row, r1 = range.row + range.rowCount - 1, c0 = range.col, c1 = range.col + range.colCount - 1;
    let bottom = r1;
    for (const nc of [c1 + 1, c0 - 1]) {
      if (nc < 0 || nc >= C) continue;
      let x = r0;
      while (x < R && s.getValue(x, nc) != null) x++;
      bottom = Math.max(bottom, x - 1);
    }
    if (bottom <= r1) return;
    this.fill(range, { row: bottom, col: c1 }, false);
  }
  private sheetList(hidden = false): void {
    this.closeMenu();
    const wb = this.view.workbook;
    const items: MenuItemData[] = wb.sheets.flatMap((sheet, index) => (hidden ? !!sheet.visible() : !sheet.visible()) ? [] : [{ name: String(index), text: sheet.name(), itemClass: index === wb.getActiveSheetIndex() ? 'opensheets-active-sheet' : undefined }]);
    const menu = renderMenu(wb.contextMenu, items, item => { const index = Number(item.name); if (hidden) wb.getSheet(index).visible(true); wb.setActiveSheetIndex(index); wb.startSheetIndex(index); this.closeMenu(); });
    menu.classList.add('opensheets-sheet-list');
    const wrapper = document.createElement('div'); wrapper.className = 'opensheets-sheet-search';
    Object.assign(wrapper.style, { position: 'absolute', zIndex: '10', left: '80px', bottom: '17px' });
    const label = document.createElement('label'); label.textContent = hidden ? ltext('sheets.unhideSheet', 'Unhide Sheet:') : ltext('sheets.activeSheet', 'Active Sheet:');
    const search = document.createElement('input'); search.setAttribute('aria-label', label.textContent);
    search.addEventListener('input', () => { for (const item of menu.children) { const element = item as HTMLElement; element.hidden = !element.textContent?.toLowerCase().includes(search.value.toLowerCase()); } });
    menu.style.maxHeight = `${this.view.viewHeight - 80}px`; menu.style.overflow = 'auto';
    wrapper.append(label, search, menu); this.view.root.append(wrapper); this.menu = wrapper;
  }
  private renameTab(event: MouseEvent): void {
    const hit = this.tabHit(event.clientX, event.clientY), wb = this.view.workbook;
    if (!hit || hit.index < 0) return;
    const s = wb.getSheet(hit.index);
    wb._emit(Events.SheetTabDoubleClick, { sheet: s, sheetName: s.name(), sheetTabIndex: hit.index });
    if (!wb.options.tabEditable) return;
    const rect = this.view.tabs.getBoundingClientRect(), rootRect = this.view.root.getBoundingClientRect();
    const input = document.createElement('input'); input.className = 'gc-sheetTabEditor'; input.value = s.name();
    const vertical = this.view.tabVertical;
    // The trial's editor hugs the tab text: inset box over the slot, no border, white background.
    Object.assign(input.style, vertical
      ? { left: `${rect.left - rootRect.left + 9}px`, top: `${rect.top - rootRect.top + hit.x}px`, width: '41px', height: '16px' }
      : { left: `${rect.left - rootRect.left + hit.x + 14}px`, top: `${rect.top - rootRect.top + 2}px`, width: `${hit.width - 22}px`, height: '20px' });
    this.view.root.append(input); input.focus(); input.select();
    let done = false;
    const finish = (cancel: boolean) => {
      if (done) return;
      done = true;
      // TASK 110 (trial): an invalid name CLOSES the editor and shows a message — the editor is
      // not kept open with the bad text. The host (Designer) renders the alert through the
      // renderer-level `tabRenameError` hook; a bare workbook just closes silently.
      if (!cancel && input.value !== s.name()) {
        try { s.name(input.value); } catch (error) {
          input.remove(); this.view.schedule();
          (this.view as { tabRenameError?: (error: Error) => void }).tabRenameError?.(error as Error);
          return;
        }
      }
      input.remove(); this.view.schedule();
    };
    input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') finish(e.key === 'Escape'); });
    input.addEventListener('blur', () => finish(false));
  }
  private copy(event: ClipboardEvent | null, cut: boolean): void {
    if (event && (this.editing || this.commentUi.consumes(event.target))) return;
    // TASK 116: with a floating object selected the clipboard chords belong to the object, not
    // to the cell block (trial: Ctrl+C/Ctrl+X with a chart selected leave the cells untouched).
    if (this.selectedFloatingObjects().length) return;
    const fromKey = !!event && this.keyCopyAt > 0 && performance.now() - this.keyCopyAt < 1000; if (fromKey) this.keyCopyAt = 0;
    const s = this.view.sheet!, selected = s.getSelections().at(-1); if (!selected) return;
    const used = s._usedRange();
    const range = selected.normalized(selected.row < 0 ? used.row + 1 : s.getRowCount(), selected.col < 0 ? used.col + 1 : s.getColumnCount());
    const info = { ...this.info(range), cellRange: range, copyData: '', cancel: false, isCutting: cut };
    if (!fromKey) { s._emit(Events.ClipboardChanging, info); if (info.cancel) { event?.preventDefault(); return; } }
    const values = s.getArray(range.row, range.col, range.rowCount, range.colCount), text = encodeTSV(values);
    const escape = (value: unknown) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
    event?.clipboardData?.setData('text/plain', text + '\r\n'); // TASK 125: the trial (like Excel) always ends the plain-text flavour with a CRLF — even for one cell and for an empty one (`.probe/t125-p13.log`)
    event?.clipboardData?.setData('text/html', this.copyHtml(range, escape));
    event?.preventDefault();
    // The keyboard chord already ran the internal copy/cut for this keystroke: only fill the OS clipboard.
    if (fromKey) return;
    const formulas = s.getArray(range.row, range.col, range.rowCount, range.colCount, true);
    const styles: (Style | null)[][] = [];
    for (let r = 0; r < range.rowCount; r++) {
      const rowStyles: (Style | null)[] = [];
      for (let c = 0; c < range.colCount; c++) {
        const style = s.getStyle(range.row + r, range.col + c);
        rowStyles.push(style instanceof Style ? style.clone() : style ?? null);
      }
      styles.push(rowStyles);
    }
    this.clipboard = { sheet: s, range, values, formulas, styles }; this.cut = cut; this.view.copiedRange = range;
    if (this.ants) clearInterval(this.ants);
    this.ants = setInterval(() => this.view.drawSelection(), 120);
    s._emit(Events.ClipboardChanged, { ...info, copyData: text }); this.view.drawSelection();
  }
  /**
   * TASK 112 item 3 (black-box `.probe/t112` copy capture from the trial): the HTML flavour of a
   * copy is a styled `<table>` — cell text is the DISPLAYED text, every `<td>` carries the font (in
   * pt), colours, alignment and `white-space`/`vertical-align`, and merged areas become
   * `colspan`/`rowspan` plus a `mso-data-placement:same-cell` filler — so pasting into Excel for
   * Windows (or back into either product) keeps the formatting, not just the values.
   */
  private copyHtml(range: Range, escape: (value: unknown) => string): string {
    const s = this.view.sheet!;
    const pxToPt = (value: string): string => {
      const n = parseFloat(value);
      return Number.isFinite(n) ? `${Math.round((n * 72) / 96 * 1e4) / 1e4}pt` : value;
    };
    const hAligns = ['left', 'center', 'right', '', 'centerContinuous', 'distributed', 'justify'];
    const vAligns = ['top', 'middle', 'bottom'];
    const filler = ' style="mso-data-placement:same-cell;"';
    // Merged cells: anchors get colspan/rowspan, the covered positions become `same-cell` fillers
    // (exactly what Excel itself writes, and what our paste — and the trial's — reads back).
    const anchors = new Map<string, { rowCount: number; colCount: number }>();
    const covered = new Set<string>();
    for (const span of s.getSpans(range)) {
      anchors.set(`${span.row},${span.col}`, { rowCount: span.rowCount, colCount: span.colCount });
      for (let i = 0; i < span.rowCount; i++) for (let j = 0; j < span.colCount; j++) if (i || j) covered.add(`${span.row + i},${span.col + j}`);
    }
    const rows: string[] = [];
    for (let r = 0; r < range.rowCount; r++) {
      const cells: string[] = [];
      for (let c = 0; c < range.colCount; c++) {
        const row = range.row + r, col = range.col + c;
        if (covered.has(`${row},${col}`)) { cells.push(`<td${filler}></td>`); continue; }
        const span = anchors.get(`${row},${col}`);
        const rowCount = Math.min(span?.rowCount ?? 1, range.rowCount - r), colCount = Math.min(span?.colCount ?? 1, range.colCount - c);
        const style = s.getActualStyle(row, col);
        const decl: string[] = [];
        if (style.backColor && style.backColor !== 'white') decl.push(`background-color: ${style.backColor}`);
        if (style.foreColor) decl.push(`color: ${style.foreColor}`);
        decl.push(`font: ${[style.fontWeight === 'bold' || style.fontWeight === '700' ? 'bold' : '', style.fontStyle === 'italic' ? 'italic' : '', pxToPt(String(style.fontSize ?? '12px')), String(style.fontFamily ?? 'Calibri')].filter(Boolean).join(' ')}`);
        if (Number(style.textDecoration ?? 0) & 1) decl.push('text-decoration: underline');
        const align = hAligns[Number(style.hAlign ?? 3)] ?? '';
        if (align) decl.push(`text-align: ${align}`);
        decl.push(`white-space: ${style.wordWrap ? 'normal' : 'nowrap'}`);
        decl.push(`vertical-align: ${vAligns[Number(style.vAlign ?? 0)] ?? 'top'}`);
        const attrs = `${colCount > 1 ? ` colspan="${colCount}"` : ''}${rowCount > 1 ? ` rowspan="${rowCount}"` : ''} style="${decl.join('; ')}"`;
        cells.push(`<td${attrs}>${escape(s.getText(row, col))}</td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table gc-sjs-clipboard="true" style="border-collapse: collapse;table-layout: fixed"><tbody>${rows.join('')}</tbody></table>`;
  }
  /** Programmatic Copy/Cut (used by the Designer context menu, mirrors Ctrl+C/X). */
  /** performance.now() of the last keyboard copy/cut chord (the native copy event that follows only fills the OS clipboard). */
  private keyCopyAt = 0;
  /** A keyboard paste chord waits one tick for the native paste event before using the internal clipboard. */
  private keyPastePending = false;
  _copySelection(cut: boolean): void { this.copy(null, cut); }
  /** Clear the pending copy/cut state (after a cut-paste completes the move). */
  _clearClipboard(): void {
    this.clipboard = undefined; this.cut = false;
    this.view.copiedRange = undefined;
    if (this.ants) { clearInterval(this.ants); this.ants = 0 as never; }
    this.view.drawSelection();
  }
  private paste(event: ClipboardEvent): void {
    this.keyPastePending = false; // the native paste arrived: it carries what is really on the clipboard
    if (this.editing || this.commentUi.consumes(event.target)) return;
    if (this.selectedFloatingObjects().length) return; // TASK 116: same rule as `copy` (trial parity)
    event.preventDefault();
    const html = event.clipboardData?.getData('text/html'), text = event.clipboardData?.getData('text/plain') ?? '';
    let values = decodeTSV(text);
    // TASK 112 item 3 (black-box `.probe/t112`): when the clipboard carries Excel's `text/html`, the
    // table (not the tab-separated fallback) decides the grid, the formats and the fonts.
    let cells: PastedCell[][] | undefined;
    if (html) {
      const grid = parseExcelHtml(html);
      if (grid?.length) {
        cells = grid;
        values = grid.map(row => row.map(cell => cell.text ?? ''));
      }
    }
    this.pasteValues(values, cells);
  }
  /**
   * Where a clipboard paste lands: the copied block at the active cell, or — when the current
   * selection is a whole multiple of the block and this is a copy, not a cut — the WHOLE
   * selection, which the trial fills by repeating (tiling) the block. TASK 106, measured on the
   * official trial (`?side=official`): 1x1 into 1x4 and 2x2 into 4x4 tile and the selection stays;
   * 2x2 into 3x3, a cut and a foreign OS-clipboard paste do not.
   */
  private pasteTarget(clip: { range: Range }, cut: boolean): Range {
    const s = this.view.sheet!, row = s.getActiveRowIndex(), col = s.getActiveColumnIndex();
    const block = new Range(row, col, Math.min(clip.range.rowCount, s.getRowCount() - row), Math.min(clip.range.colCount, s.getColumnCount() - col));
    if (cut) return block;
    const sel = s.getSelections().at(-1);
    if (sel && sel.row >= 0 && sel.col >= 0 && sel.rowCount < s.getRowCount() && sel.colCount < s.getColumnCount()
      && (sel.rowCount > clip.range.rowCount || sel.colCount > clip.range.colCount)
      && sel.rowCount % clip.range.rowCount === 0 && sel.colCount % clip.range.colCount === 0) return new Range(sel.row, sel.col, sel.rowCount, sel.colCount);
    return block;
  }
  pasteValues(values: string[][], cells?: PastedCell[][]): void {
    const s = this.view.sheet!;
    let row = s.getActiveRowIndex(), col = s.getActiveColumnIndex();
    if (!s._isEditableCell(row, col)) return;
    const clip = this.clipboard?.sheet === s && encodeTSV(values) === encodeTSV(this.clipboard.values) ? this.clipboard : undefined;
    const range = clip ? this.pasteTarget(clip, this.cut) : new Range(row, col, values.length, Math.max(...values.map(row => row.length)));
    if (clip) { row = range.row; col = range.col; }
    const info = { ...this.info(range), cellRange: range, pasteData: { text: encodeTSV(values) }, cancel: false };
    s._emit(Events.ClipboardPasting, info); if (info.cancel) return;
    if (clip) {
      const source = clip.range;
      this.undoableMutation('clipboardPaste', [source, range], () => {
        if (this.cut) s.moveTo(source.row, source.col, row, col, source.rowCount, source.colCount);
        else for (let r = 0; r < range.rowCount; r += source.rowCount) for (let c = 0; c < range.colCount; c += source.colCount)
          s.copyTo(source.row, source.col, range.row + r, range.col + c, Math.min(source.rowCount, range.rowCount - r), Math.min(source.colCount, range.colCount - c));
      });
      if (this.cut) this.clearCopy();
    } else this._pasteCells(range, values, cells);
    s._userSetSelection(range.row, range.col, range.rowCount, range.colCount);
    s._emit(Events.ClipboardPasted, info);
  }
  /**
   * TASK 112 item 3: a FOREIGN clipboard (Excel, a browser, another app) is written as one undoable
   * step carrying what the trial keeps from it: the re-typed value (number/date/percent/currency,
   * leading `+`/`-` as a formula), the number format the trial detects (`#,##0.00`, `0.00%`,
   * `$#,##0.00;[Red]($#,##0.00)`, `M/d/yyyy`, …) and, for an Excel `text/html` payload, the cell
   * style (font, colours, alignment, word wrap) on every grid position — merged cells included,
   * which keep the style but no value, exactly like the trial.
   */
  private _pasteCells(range: Range, values: string[][], cells?: PastedCell[][]): void {
    const s = this.view.sheet!, wb = this.view.workbook;
    const rowCount = range.rowCount, colCount = range.colCount;
    // Merged cells travel with the paste (`colspan`/`rowspan`), and the trial re-creates them:
    // measured `[8,0,1,2]` for a `<td colspan=2>` header, `[13,0,2,1]` for a `<td rowspan=2>`.
    const spans: { row: number; col: number; rowCount: number; colCount: number }[] = [];
    for (let r = 0; r < rowCount; r++) for (let c = 0; c < colCount; c++) {
      const span = cells?.[r]?.[c]?.span;
      if (span) spans.push({ row: range.row + r, col: range.col + c, rowCount: Math.min(span.rowCount, rowCount - r), colCount: Math.min(span.colCount, colCount - c) });
    }
    const beforeSpans = s.getSpans(range).map(span => ({ row: span.row, col: span.col, rowCount: span.rowCount, colCount: span.colCount }));
    const before: { value: unknown; formula: unknown; style: Style | null | undefined }[][] = [];
    const next: { write: boolean; value: unknown; style: Style | null | undefined }[][] = [];
    for (let r = 0; r < rowCount; r++) {
      const oldRow: typeof before[number] = [], newRow: typeof next[number] = [];
      for (let c = 0; c < colCount; c++) {
        const row = range.row + r, col = range.col + c;
        const style = s.getStyle(row, col);
        oldRow.push({ value: s.getValue(row, col), formula: s.getFormula(row, col), style: style instanceof Style ? style : style ?? undefined });
        const cell = cells?.[r]?.[c];
        const text = cell ? cell.text ?? '' : values[r]?.[c] ?? '';
        const detected = cell ? (cell.text === null ? undefined : detectPastedText(cell.text)) : detectPastedText(text);
        const draft: { write: boolean; value: unknown; style: Style | null | undefined } = {
          write: cell ? cell.text !== null : true,
          value: null,
          style: undefined,
        };
        if (draft.write) {
          if (detected?.formula) draft.value = `=${detected.formula}`; // setFormula strips `=`; the trial stores the raw text
          else if (detected) draft.value = detected.value ?? null;
          else draft.value = this.parseText(text, row, col);
        }
        const spec = cell?.style;
        const format = spec?.formatter ?? detected?.formatter;
        if (spec || format) {
          const carried = style instanceof Style ? style.clone() : style ? Object.assign(new Style(), style) : new Style();
          if (spec) {
            // Excel's HTML replaces the cell style the way the trial's does (explicit font, wrap, vAlign).
            const replaced = new Style();
            replaced.font = spec.font ?? '';
            if (spec.fontWeight) replaced.fontWeight = spec.fontWeight;
            if (spec.fontStyle) replaced.fontStyle = spec.fontStyle;
            if (spec.foreColor) replaced.foreColor = spec.foreColor;
            if (spec.backColor) replaced.backColor = spec.backColor;
            if (spec.hAlign !== undefined) replaced.hAlign = spec.hAlign;
            if (spec.textDecoration) replaced.textDecoration = spec.textDecoration;
            replaced.vAlign = spec.vAlign ?? 1;
            replaced.wordWrap = spec.wordWrap ?? true;
            if (format) replaced.formatter = format;
            draft.style = replaced;
          } else {
            if (format) carried.formatter = format;
            draft.style = carried;
          }
        }
        newRow.push(draft);
      }
      before.push(oldRow); next.push(newRow);
    }
    const commandName = 'clipboardPasteFormatted';
    wb.commandManager().register(commandName, { canUndo: true, execute: (_ctx, _options, undo) => {
      wb.suspendPaint();
      try {
        for (let r = 0; r < rowCount; r++) for (let c = 0; c < colCount; c++) {
          const row = range.row + r, col = range.col + c, item = next[r][c], old = before[r][c];
          if (item.style !== undefined) s.setStyle(row, col, undo ? old.style ?? null : item.style);
          if (!item.write && undo) continue;
          const nextValue = undo ? old.value : item.value;
          if (undo && old.formula) { s.setFormula(row, col, String(old.formula)); s._setCalculatedValue(row, col, nextValue); }
          else if (typeof nextValue === 'string' && nextValue.startsWith('=')) s.setFormula(row, col, nextValue);
          else s.setValue(row, col, nextValue);
          if (!Object.is(old.value, nextValue)) s._emit(Events.ValueChanged, { ...this.info({ row, col }), oldValue: old.value, newValue: nextValue });
        }
        if (spans.length || beforeSpans.length) {
          for (const span of undo ? spans : beforeSpans) s.removeSpan(span.row, span.col);
          for (const span of undo ? beforeSpans : spans) s.addSpan(span.row, span.col, span.rowCount, span.colCount);
        }
      } finally { wb.resumePaint(); }
      return true;
    } });
    wb.commandManager().execute({ cmd: commandName });
  }
  /**
   * Context-menu paste options (`pasteFormula`, `pasteFormatting`,
   * `pasteValuesFormatting`, `pasteFormulaFormatting`): apply the matching
   * subset of the internal clipboard snapshot at the active cell. Same-sheet
   * formulas are re-based to the paste position; values are pasted without the
   * formula for the values-only variants (trial Paste Options behaviour).
   */
  pasteSpecial(option: 'pasteFormula' | 'pasteFormatting' | 'pasteValuesFormatting' | 'pasteFormulaFormatting'): void {
    const s = this.view.sheet!, clip = this.clipboard;
    if (!clip) return; // the trial needs its internal clipboard state for these items
    const withFormula = option === 'pasteFormula' || option === 'pasteFormulaFormatting';
    const withStyle = option === 'pasteFormatting' || option === 'pasteValuesFormatting' || option === 'pasteFormulaFormatting';
    const row = s.getActiveRowIndex(), col = s.getActiveColumnIndex();
    if (!s._isEditableCell(row, col)) return;
    // TASK 106: the trial's Paste Options buttons tile the block over a whole-multiple selection
    // (measured: 1x1 copied, J4:M4 selected, "Paste Value" fills all four and keeps the selection).
    const range = this.pasteTarget(clip, false);
    const rowCount = range.rowCount, colCount = range.colCount;
    if (rowCount <= 0 || colCount <= 0) return;
    const info = { ...this.info(range), cellRange: range, pasteData: { text: '' }, cancel: false };
    s._emit(Events.ClipboardPasting, info); if (info.cancel) return;
    const sameSheet = clip.sheet === s;
    const snapshot = () => {
      const rows: { f: unknown; v: unknown; st: Style | null }[][] = [];
      for (let r = 0; r < rowCount; r++) {
        const line: { f: unknown; v: unknown; st: Style | null }[] = [];
        for (let c = 0; c < colCount; c++) {
          const cellRow = range.row + r, cellCol = range.col + c;
          const style = s.getStyle(cellRow, cellCol);
          line.push({ f: s.getFormula(cellRow, cellCol), v: s.getValue(cellRow, cellCol), st: style instanceof Style ? style.clone() : style ?? null });
        }
        rows.push(line);
      }
      return rows;
    };
    const restore = (rows: { f: unknown; v: unknown; st: Style | null }[][]) => {
      for (let r = 0; r < rowCount; r++) for (let c = 0; c < colCount; c++) {
        const cellRow = range.row + r, cellCol = range.col + c, { f, v, st } = rows[r][c];
        if (typeof f === 'string' && f) { s.setFormula(cellRow, cellCol, f); s._setCalculatedValue(cellRow, cellCol, v); }
        else { s.setFormula(cellRow, cellCol, null); s.setValue(cellRow, cellCol, v ?? null); }
        s.setStyle(cellRow, cellCol, st);
      }
    };
    const before = snapshot();
    this.view.workbook.suspendPaint(); s.suspendCalcService();
    try {
      for (let r = 0; r < rowCount; r++) for (let c = 0; c < colCount; c++) {
        const cellRow = range.row + r, cellCol = range.col + c;
        const sr = r % clip.range.rowCount, sc = c % clip.range.colCount; // the block repeats across a tiled target
        const sourceRow = clip.range.row + sr, sourceCol = clip.range.col + sc;
        if (withFormula) {
          const formula = clip.sheet.getFormula(sourceRow, sourceCol);
          if (typeof formula === 'string' && formula) {
            if (sameSheet) s.setFormula(cellRow, cellCol, adjustFormula(formula, cellRow - sourceRow, cellCol - sourceCol));
            else { s.setFormula(cellRow, cellCol, formula); s._setCalculatedValue(cellRow, cellCol, clip.values[sr][sc]); }
          }
          else { s.setFormula(cellRow, cellCol, null); s.setValue(cellRow, cellCol, clip.values[sr][sc] ?? null); }
        }
        else if (option !== 'pasteFormatting') { s.setFormula(cellRow, cellCol, null); s.setValue(cellRow, cellCol, clip.values[sr][sc] ?? null); }
        if (withStyle) {
          const style = clip.styles[sr][sc];
          s.setStyle(cellRow, cellCol, style instanceof Style ? style.clone() : style);
        }
      }
    } finally { s.resumeCalcService(); this.view.workbook.resumePaint(); }
    const after = snapshot();
    let first = true;
    const wb = this.view.workbook;
    wb.commandManager().register('clipboardPaste', { canUndo: true, execute: (_ctx, _opts, undo) => {
      if (first) { first = false; return true; }
      wb.suspendPaint(); s.suspendCalcService();
      try { restore(undo ? before : after); } finally { s.resumeCalcService(); wb.resumePaint(); }
      return true;
    } });
    wb.commandManager().execute({ cmd: 'clipboardPaste' });
    s._userSetSelection(range.row, range.col, range.rowCount, range.colCount);
    s._emit(Events.ClipboardPasted, info);
  }
  private undoableMutation(name: string, ranges: Range[], mutate: () => void): void {
    const s = this.view.sheet!, wb = this.view.workbook;
    const before = s._snapshotRanges(ranges);
    wb.suspendPaint(); s.suspendCalcService();
    try { mutate(); } finally { s.resumeCalcService(); wb.resumePaint(); }
    const after = s._snapshotRanges(ranges);
    let first = true;
    wb.commandManager().register(name, { canUndo: true, execute: (_ctx, _opts, undo) => {
      if (first) { first = false; return true; }
      wb.suspendPaint(); s.suspendCalcService();
      try { (undo ? before : after)(); } finally { s.resumeCalcService(); wb.resumePaint(); }
      return true;
    } });
    wb.commandManager().execute({ cmd: name });
  }
  private clearValues(): void {
    const s = this.view.sheet!;
    if (s.options.isProtected && !s.getSelections().some(range => s._isEditableCell(range.row, range.col))) return;
    const ranges = s.getSelections();
    this.undoableMutation('clearRange', ranges, () => {
      for (const [row, col, oldValue, formula] of s._storedCells()) if ((oldValue != null || formula) && ranges.some(range => range.contains(row, col)) && s._isEditableCell(row, col)) {
        s.setValue(row, col, null); s._emit(Events.ValueChanged, { ...this.info({ row, col }), oldValue: oldValue ?? null, newValue: null });
      }
    });
  }
  /** Focus the sheet for keyboard/clipboard input: the contenteditable sink, kept empty (TASK 106). */
  focusKeyboard(): void {
    this.keyboardSink.focus({ preventScroll: true });
    this.keyboardSink.textContent = '';
  }
  private clearCopy(): void { this.view.copiedRange = undefined; this.clipboard = undefined; if (this.ants) clearInterval(this.ants); this.ants = undefined; this.view.drawSelection(); }
  private fill(source: Range, end: Cell, copy = false): void {
    const s = this.view.sheet!;
    const target = source.union(new Range(end.row, end.col));
    if (source.equals(target)) return;
    const info = { sheet: s, sheetName: s.name(), fillRange: target, fillDirection: target.rowCount > source.rowCount ? 0 : 1, autoFillType: this.view.workbook.options.defaultDragFillType, cancel: false };
    s._emit(Events.DragFillBlock, info); if (info.cancel) return;
    const vertical = target.rowCount > source.rowCount;
    const fillType = copy ? 0 : Number(this.view.workbook.options.defaultDragFillType);
    const data = s.getArray(source.row, source.col, source.rowCount, source.colCount);
    const repeat = (n: number, count: number) => ((n % count) + count) % count;
    this.undoableMutation('fill', [target], () => {
      for (let r = target.row; r < target.row + target.rowCount; r++) for (let c = target.col; c < target.col + target.colCount; c++) {
        if (source.contains(r, c)) continue;
        const sr = source.row + repeat(r - source.row, source.rowCount), sc = source.col + repeat(c - source.col, source.colCount);
        const formula = s.getFormula(sr, sc), oldValue = s.getValue(r, c);
        if (fillType !== 2) {
          if (fillType === 4) s.setValue(r, c, null);
          else if (formula) s.setFormula(r, c, adjustFormula(formula, r - sr, c - sc));
          else s.setValue(r, c, fillType === 0 ? data[sr - source.row][sc - source.col] : vertical ? seriesValue(data.map(row => row[sc - source.col]), r - source.row) : seriesValue(data[sr - source.row], c - source.col));
        }
        if (fillType !== 3 && fillType !== 4) s.setStyle(r, c, s.getStyle(sr, sc));
        const next = s.getValue(r, c); if (!Object.is(oldValue, next)) s._emit(Events.ValueChanged, { ...this.info({ row: r, col: c }), oldValue, newValue: next });
      }
    });
    s._userSetSelection(target.row, target.col, target.rowCount, target.colCount); s._emit(Events.DragFillBlockCompleted, info);
  }
  private move(source: Range, dr: number, dc: number): void {
    const s = this.view.sheet!; if (!dr && !dc) return;
    const row = Math.max(0, Math.min(s.getRowCount() - source.rowCount, source.row + dr)), col = Math.max(0, Math.min(s.getColumnCount() - source.colCount, source.col + dc));
    const info = { sheet: s, sheetName: s.name(), fromRow: source.row, fromCol: source.col, toRow: row, toCol: col, rowCount: source.rowCount, colCount: source.colCount, cancel: false };
    s._emit(Events.DragDropBlock, info); if (info.cancel) return;
    this.undoableMutation('dragDrop', [source, new Range(row, col, source.rowCount, source.colCount)], () => s.moveTo(source.row, source.col, row, col, source.rowCount, source.colCount)); s._userSetSelection(row, col, source.rowCount, source.colCount); s._emit(Events.DragDropBlockCompleted, info);
  }
  openFilter(filter: RowFilterBase, column: number, x: number, y: number, title: string): void {
    this.closeMenu();
    const root = filterMenu(this.view.sheet!, filter, column, title, () => this.closeMenu(), dialog => {
      this.closeMenu(); this.view.root.append(dialog); this.menu = dialog;
    });
    // The trial aligns to the cell's left and clamps to the host edge.
    Object.assign(root.style, { left: `${Math.max(5, Math.min(x + this.view.cellRect(0, filter.range!.col + column).width - 239, this.view.width - 244)) + this.view.viewportX}px`, top: `${Math.max(0, Math.min(y, this.view.height - 416)) + this.view.viewportY}px` });
    this.view.root.append(root); this.menu = root; root.focus();
  }
  private contextMenu(event: MouseEvent): void {
    const wb = this.view.workbook;
    if (!wb.options.allowContextMenu || this.editing) return;
    event.preventDefault(); this.closeMenu();
    const { x, y } = this.point(event), tab = this.tabHit(event.clientX, event.clientY);
    const rootPoint = this.rootPoint(event);
    if (tab && tab.index >= 0) wb.setActiveSheetIndex(tab.index);
    const s = this.view.sheet!, hit = this.hit(event);
    if (!tab && hit && !s.getSelections().some(range => range.contains(hit.row, hit.col))) {
      if (hit.row < 0 || hit.col < 0) s._setUserSelections([new Range(hit.row, hit.col, hit.row < 0 ? -1 : 1, hit.col < 0 ? -1 : 1)], Math.max(0, hit.row), Math.max(0, hit.col));
      else s._userSetActiveCell(hit.row, hit.col);
    }
    const area = tab ? 'sheetTab' : !hit || hit.row < 0 && hit.col < 0 ? 'corner' : hit.row < 0 ? 'colHeader' : hit.col < 0 ? 'rowHeader' : 'viewport';
    const table = hit && hit.row >= 0 && hit.col >= 0 ? s.tables.find(hit.row, hit.col) : null;
    const comment = s.comments.get(s.getActiveRowIndex(), s.getActiveColumnIndex());
    const thread = s.threadedComments.get(s.getActiveRowIndex(), s.getActiveColumnIndex());
    const excluded = new Set(['gc.spread.pasteSpecial', 'gc.spread.paste', 'gc.spread.ganttSheetPaste', 'gc.spread.insertCopiedCells', 'gc.spread.insertCutCells', 'gc.spread.rowHeaderinsertCopiedCells', 'gc.spread.rowHeaderinsertCutCells', 'gc.spread.colHeaderinsertCopiedCells', 'gc.spread.colHeaderinsertCutCells', 'gc.spread.pinRows', 'gc.spread.pinColumns', 'gc.spread.colHeadermodifyColumn', 'gc.spread.colHeaderremoveColumn', 'gc.spread.colHeadersetPrimaryKey', 'gc.spread.rowHeaderpromote', 'gc.spread.rowHeaderdemote', 'gc.spread.rowHeadermoveUp', 'gc.spread.rowHeadermoveDown', 'gc.spread.rowHeaderaddAfter', 'gc.spread.rowHeaderaddBefore', 'gc.spread.rowHeaderaddAbove', 'gc.spread.rowHeaderaddBelow']);
    const menu = wb.contextMenu;
    const items = compactMenu(menu.menuData.filter(item => {
      if (item.visible === false || excluded.has(item.name ?? '') || item.name?.startsWith('reportSheet')) return false;
      if (/colHeader(?:expand|collapse)/.test(item.name ?? '') && s.columnOutlines.getMaxLevel() < 0) return false;
      if (item.type === 'separator') return true;
      if (['gc.spread.editComment', 'gc.spread.deleteComment', 'gc.spread.toggleComment'].includes(item.name ?? '') && !comment) return false;
      if (item.name === 'gc.spread.insertComment' && (comment || thread || area === 'corner')) return false;
      if (item.name === 'gc.spread.insertThreadedComment' && (thread || comment || area === 'corner')) return false;
      if (['gc.spread.replyToThreadedComment', 'gc.spread.deleteThreadedComment'].includes(item.name ?? '') && !thread) return false;
      return !item.workArea || item.workArea.includes(area) || !!table && item.workArea.includes('table');
    }).map(item => item.name === 'gc.spread.unhideSheet' ? { ...item, disable: !wb.sheets.some(sheet => !sheet.visible()) } : { ...item }));
    const hitInfo = tab ? { tabStripHitInfo: { sheetTab: { sheetName: s.name(), sheetIndex: wb.getActiveSheetIndex() } }, x, y } : { worksheetHitInfo: { x, y, row: Math.max(0, hit?.row ?? 0), col: Math.max(0, hit?.col ?? 0), rowViewportIndex: hit && hit.row < 0 ? -1 : 1, colViewportIndex: hit && hit.col < 0 ? -1 : 1, hitTestType: area === 'corner' ? 0 : area === 'colHeader' ? 1 : area === 'rowHeader' ? 2 : 3 }, x, y };
    if (menu.onOpenMenu(menu.menuData, items, hitInfo, wb)) return;
    const root = renderMenu(menu, items, (item, host, e) => {
      const options = menu.menuView.getCommandOptions(item, host, e);
      this.closeMenu(); this.menuCommand(item, options, event);
    });
    if (tab) root.classList.add('opensheets-tab-menu');
    this.view.root.append(root); this.menu = root;
    // The trial right-aligns the menu to the cursor when it would overflow the host, and lets tab menus reach 13px past the strip edge.
    const menuWidth = root.offsetWidth;
    const left = rootPoint.x + menuWidth > this.view.width ? Math.max(0, rootPoint.x - menuWidth + 4) : rootPoint.x;
    root.style.left = `${Math.max(0, left)}px`;
    root.style.top = `${Math.max(0, Math.min(rootPoint.y, (tab ? this.view.viewHeight + this.view.viewportY + 12 : this.view.height) - root.offsetHeight))}px`;
    root.focus();
  }
  private menuCommand(item: MenuItemData, options: unknown, event: MouseEvent): void {
    const wb = this.view.workbook, s = this.view.sheet!, range = s.getSelections().at(-1)!;
    const action = item.name?.replace('gc.spread.', '') ?? '';
    if (typeof item.command === 'function') { item.command(wb, options); return; }
    if (item.command && Object.hasOwn(wb.commandManager(), item.command)) { wb.commandManager().execute({ cmd: item.command, sheetName: s.name(), commandOptions: options }); return; }
    switch (action) {
      case 'copy': document.execCommand('copy'); return;
      case 'cut': document.execCommand('cut'); return;
      case 'pasteFormula': case 'pasteFormatting': case 'pasteValuesFormatting': case 'pasteFormulaFormatting': this.pasteSpecial(action); return;
      case 'pasteAll': case 'pasteValues':
        if (this.clipboard) this.pasteValues(this.clipboard.values.map(row => row.map(v => v == null ? '' : String(v))));
        else void navigator.clipboard?.readText().then(text => this.pasteValues(decodeTSV(text))); return;
      case 'clearContents': this.clearValues(); return;
      case 'insertRows': s.addRows(Math.max(0, range.row), Math.max(1, range.rowCount)); return;
      case 'insertColumns': s.addColumns(Math.max(0, range.col), Math.max(1, range.colCount)); return;
      case 'deleteRows': s.deleteRows(Math.max(0, range.row), Math.max(1, range.rowCount)); return;
      case 'deleteColumns': s.deleteColumns(Math.max(0, range.col), Math.max(1, range.colCount)); return;
      case 'hideRows': case 'unhideRows': for (let r = Math.max(0, range.row - (action === 'unhideRows' ? 1 : 0)); r < range.row + range.rowCount + (action === 'unhideRows' ? 1 : 0); r++) s.setRowVisible(r, action === 'unhideRows'); return;
      case 'hideColumns': case 'unhideColumns': for (let c = Math.max(0, range.col - (action === 'unhideColumns' ? 1 : 0)); c < range.col + range.colCount + (action === 'unhideColumns' ? 1 : 0); c++) s.setColumnVisible(c, action === 'unhideColumns'); return;
      case 'insertSheet': wb.addSheet(wb.getActiveSheetIndex()); return;
      case 'deleteSheet': if (wb.getSheetCount() > 1) wb.removeSheet(wb.getActiveSheetIndex()); return;
      case 'startEditSheetName': this.renameTab(event); return;
      case 'hideSheet': if (wb.sheets.filter(sheet => sheet.visible()).length > 1) { s.visible(false); wb.setActiveSheetIndex(wb.sheets.findIndex(sheet => !!sheet.visible())); } return;
      case 'unhideSheet': this.sheetList(true); return;
      case 'filter': { const used = s._usedRange(); const filter = new HideRowFilter(new Range(0, 0, used.row + 1, used.col + 1)); s.rowFilter(filter); return; }
      case 'sortAscend': case 'sortDescend': { const used = s._usedRange(); s.sortRange(0, 0, used.row + 1, used.col + 1, true, [{ index: s.getActiveColumnIndex(), ascending: action === 'sortAscend' }]); return; }
      case 'insertComment': this.commentUi.insertComment(); return;
      case 'editComment': this.commentUi.editComment(); return;
      case 'deleteComment': this.commentUi.commit(); s.comments.remove(s.getActiveRowIndex(), s.getActiveColumnIndex()); return;
      case 'toggleComment': this.commentUi.toggleComments(); return;
      case 'insertThreadedComment': case 'replyToThreadedComment': this.commentUi.openThread(); return;
      case 'deleteThreadedComment': this.commentUi.deleteThread(); return;
      default: notImplemented(`ContextMenu.${item.command ?? action}`);
    }
  }
  private closeMenu(): void { this.menu?.remove(); this.menu = undefined; if (document.activeElement === document.body) this.focusKeyboard(); }
  /** True while the in-cell editor is open on a cell. */
  editingAt(row: number, col: number): boolean {
    return !!this.editing && this.editing.row === row && this.editing.col === col;
  }
  /** Cell button (style.cellButtons) covering the host point, if any. */
  private cellButtonAt(row: number, col: number, x: number, y: number): ButtonRect | undefined {
    return hitButton(this.view.cellButtons(row, col), x, y);
  }
  /** Run a pressed cell button's command: callback or command name, plus the ButtonClicked event. */
  private activateCellButton(row: number, col: number, index: number): void {
    const s = this.view.sheet;
    if (!s) return;
    const style = s.getActualStyle(row, col) as Record<string, unknown>;
    const list = Array.isArray(style.cellButtons) ? style.cellButtons as unknown[] : [];
    const option = (list[index] ?? {}) as Record<string, unknown>;
    if (option.enabled === false) return;
    s._emit(Events.ButtonClicked, { sheet: s, sheetName: s.name(), row, col, sheetArea: 3, index, command: option.command });
    const command = option.command;
    if (typeof command === 'function') { (command as (sheet: Worksheet, row: number, col: number, option: unknown) => void)(s, row, col, option); return; }
    if (typeof command !== 'string' || !command || command === 'none') return;
    const cm = this.view.workbook.commandManager() as object;
    if (Object.prototype.hasOwnProperty.call(cm, command)) this.view.workbook.commandManager().execute({ cmd: command, sheetName: s.name(), row, col });
  }
  destroy(): void { this.hints.close(); this.formulaLayer?.remove(); for (const layer of this.referenceLayers) layer.remove(); this.abort.abort(); if (this.ants) clearInterval(this.ants); this.closeMenu(); this.commentUi.destroy(); }
}
