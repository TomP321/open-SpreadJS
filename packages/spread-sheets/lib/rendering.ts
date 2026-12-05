import { installTabSplitter } from './rendering/tab-splitter.ts';
import { layout } from './rendering/viewport-layout.ts';
import { scrollControl } from './rendering/scroll-control.ts';
import {
  updateScrollbars,
  visibleExtent,
  scrollRange,
  maxScroll,
  scrollTotal,
} from './rendering/scrollbars.ts';
import {
  scrollItems,
  setScroll,
  showCell,
} from './rendering/scroll-position.ts';
import { a11yLabel } from './rendering/accessibility-label.ts';
import { ImageExValue } from './calc/values.ts';
import { canvasColor as resolveColor } from './colors.ts';
import { watchWebFonts } from './features/web-fonts.ts';
import type { Workbook } from './workbook.ts';
import type { Worksheet } from './worksheet.ts';
import { Range, Style, canvasFont } from './primitives.ts';
import { GeneralFormatter } from './formatter.ts';
import type { AxisLayout } from './structures.ts';
import { Interaction } from './interaction.ts';
import { type ButtonRect } from './features/cell-extras.ts';
import { drawIconGlyph } from './features/glyphs.ts';
import { usingThemedDocument } from './features/tables.ts';

import {
  axisSlots,
  element,
  type AxisSlot,
  type Rect,
  type ScrollControl,
} from './rendering-geometry.ts';

import {
  _paintImageValue,
  _paintPrintLines,
  _paintSheetBackground,
  cellButtons,
  clipCell,
  drawBorders,
  drawCameraOutlines,
  drawCommentIndicator,
  drawDataBar,
  drawFilterButtons,
  drawResizeGuide,
  drawTableHandles,
  drawText,
  drawValidationHighlight,
  drawValidationUI,
  paint,
  paintBarcodes,
  text,
} from './rendering-draw.ts';
import {
  drawHeaders,
  drawHorizontalTabs,
  drawOutlineButton,
  drawOutlines,
  drawSelection,
  drawVerticalTabs,
  filterButtonHit,
  outlineButtonHit,
  outlineHit,
  type OutlineHit,
} from './rendering-tabs.ts';

export { sheetTabLabelWidth } from './rendering-tabs.ts';

export {
  DEFAULT_CELL_TYPE,
  TAB_STRIP_THICKNESS,
  type AxisSlot,
  type Rect,
  type ScrollControl,
  type TabStripGeometry,
  axisSlots,
  borderWeight,
  columnLabel,
  element,
  fontMetrics,
  horizontalTabSlots,
  selectionBounds,
  strongerBorder,
  tabStripGeometry,
  verticalTabSlots,
  wrappedLines,
} from './rendering-geometry.ts';

export class WorkbookRenderer {
  readonly root: HTMLDivElement;
  readonly canvas: HTMLCanvasElement;
  readonly overlay: HTMLCanvasElement;
  readonly tabs: HTMLCanvasElement;
  readonly editor: HTMLTextAreaElement;
  readonly interaction: Interaction;
  readonly context: CanvasRenderingContext2D;
  readonly selectionContext: CanvasRenderingContext2D;
  tabContext: CanvasRenderingContext2D;
  vertical: ScrollControl;
  horizontal: ScrollControl;
  observer?: ResizeObserver;
  abort = new AbortController();
  frame = 0;
  destroyed = false;
  layoutDirty = true;
  fullDirty = true;
  dirtyCells: [number, number][] = [];
  styleCache = new Map<string, Style>();
  formatters = new Map<string, GeneralFormatter>();
  floatingLayer?: HTMLElement;
  contextDepth = 0;
  paintWarnings = new Set<string>();
  width = 0;
  height = 0;
  viewWidth = 0;
  viewHeight = 0;
  /** Cell button currently under the pointer (drawn with its hover background). */
  hoverButton?: { row: number; col: number; index: number };
  /** Sheet-tab index whose label is hovered in the tab strip (TASK 133: the trial bolds the
   * label of a hovered non-active tab; the active tab already draws bold, so nothing changes). */
  hoverTab?: number;
  hoverCell?: { row: number; col: number };
  viewportX = 0;
  viewportY = 0;
  tabVertical = false;
  tabPosition = 0;
  hscrollExtent = 0;
  tabStripOverflow = false;
  /** Tab pitch rectangles along the strip axis (x = start including its separator), used by drag-and-drop. */
  tabSlotRects: { index: number; x: number; width: number }[] = [];
  headerWidth = 40;
  headerHeight = 20;
  rowGutter = 0;
  colGutter = 0;
  zoom = 1;
  scrollX = 0;
  scrollY = 0;
  rows: AxisSlot[] = [];
  cols: AxisSlot[] = [];
  tabHits: {
    x: number;
    width: number;
    index: number;
    cross?: [number, number];
  }[] = [];
  copiedRange?: Range;
  currentSheet?: Worksheet;
  /** TASK 158: sheet the current `scrollX/Y` (and `offsets` pending entry) belong to. */
  _scrollOwner?: Worksheet;
  /** TASK 158: the Designer installs this to show the trial's protected-cell alert. */
  protectedCellAlert?: () => void;
  /** TASK 130: polite live region created only while `options.enableAccessibility` is on. */
  private live?: HTMLDivElement;
  offsets = new WeakMap<Worksheet, [number, number]>();
  used?: { row: number; col: number };
  readonly metrics = { frames: 0, lastFrameMs: 0, paintedCells: 0 };

  constructor(
    readonly workbook: Workbook,
    host: HTMLElement,
  ) {
    this.root = element('div', 'gc-spread-sheets sheetsmith-viewport', host);
    // TASK 130 (official black-box AX comparison): the official focusable host is a plain,
    // *unnamed* generic element (div[gcuielement=gcSheetFocusElementForTab], tabindex 0) — no
    // role=grid, no aria-label. Match it so NVDA/Narrator announce the same thing on both sides.
    this.root.tabIndex = 0;
    this.canvas = element('canvas', 'gc-sheet-canvas', this.root);
    this.overlay = element('canvas', 'gc-selection-canvas', this.root);
    const stripEdge = element('div', 'gc-tab-strip-edge', this.root);
    stripEdge.style.cssText =
      'position:absolute;left:0;height:1px;pointer-events:none;background:linear-gradient(to right,#d1d1d1,#ababab)';
    this.tabs = element('canvas', 'gc-tab-strip', this.root);
    this.context = this.canvas.getContext('2d')!;
    const save = this.context.save.bind(this.context),
      restore = this.context.restore.bind(this.context);
    this.context.save = () => {
      this.contextDepth++;
      save();
    };
    this.context.restore = () => {
      if (this.contextDepth > 0) this.contextDepth--;
      restore();
    };
    this.selectionContext = this.overlay.getContext('2d')!;
    this.tabContext = this.tabs.getContext('2d')!;
    this.editor = element('textarea', 'gc-cell-editor', this.root);
    this.editor.style.display = 'none';
    // TASK 130: the official editing element is not a Tab stop (the grid owns the keyboard).
    this.editor.spellcheck = false;
    this.editor.tabIndex = -1;
    this.vertical = this.scrollControl(true);
    this.horizontal = this.scrollControl(false);
    installTabSplitter(this, workbook);
    this.interaction = new Interaction(this);
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.schedule(true));
      this.observer.observe(host);
    }
    window.addEventListener('resize', () => this.schedule(true), {
      signal: this.abort.signal,
    });
    // Cell text drawn before the Calibri/Carlito web face arrives is repainted once it does (src/features/web-fonts.ts).
    watchWebFonts(this.abort.signal, () => this.schedule(true));
    this.a11ySync(); // TASK 130: apply enableAccessibility DOM from the start
    this.schedule(true);
  }
  get sheet(): Worksheet | undefined {
    return this.workbook.getActiveSheet();
  }
  /** TASK 130 — screen-reader support (NVDA / Narrator), official black-box measured.
   *
   * With `options.enableAccessibility` the reference component labels its cell-editor host
   * `role=textbox aria-multiline=false` and puts the announced text into its `aria-label`:
   *   "cell {A1} "                                  empty cell
   *   "cell {A1} has value {formatted}, "           value (culture-formatted text)
   *   "cell {A1} has formula ={formula}, "          appended for formula cells
   *   "cell {A1} {altText resolved}"                altText replaces value/formula parts;
   *                                                 {value} -> raw value, {formatted} -> culture text
   * The strings stay English even in it-IT culture (measured on the official); only the value
   * part follows the culture ("cell C2 has value 1,5, "). Navigation and commit both re-announce.
   * In addition (this task's spec) the same text is mirrored into an `aria-live=polite` region,
   * because aria-label mutations on the editor element are not reliably announced by NVDA/Narrator. */
  a11yEnabled(): boolean {
    return !!this.workbook.options?.enableAccessibility;
  }
  a11yLabel(sheet: Worksheet): string {
    return a11yLabel(this, sheet);
  }
  /** Re-apply (or remove) the accessibility DOM according to `options.enableAccessibility`. */
  a11ySync(): void {
    if (!this.a11yEnabled()) {
      this.live?.remove();
      this.live = undefined;
      this.editor.removeAttribute('role');
      this.editor.removeAttribute('aria-multiline');
      this.editor.removeAttribute('aria-label');
      return;
    }
    if (!this.live) {
      this.live = element('div', 'sheetsmith-a11y-live', this.root);
      this.live.setAttribute('aria-live', 'polite');
      this.live.setAttribute('aria-atomic', 'true');
      this.live.style.cssText =
        'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    }
    this.editor.setAttribute('role', 'textbox');
    this.editor.setAttribute('aria-multiline', 'false');
    const sheet = this.sheet;
    if (sheet) this.a11yAnnounce(sheet);
  }
  /** Announce the active cell of `sheet` (address + formatted value [+ formula]). */
  a11yAnnounce(sheet: Worksheet): void {
    if (!this.a11yEnabled()) return;
    if (!this.live) this.a11ySync(); // the option was flipped on after construction: build the DOM first
    const label = this.a11yLabel(sheet);
    this.editor.setAttribute('aria-label', label);
    if (this.live && this.live.textContent !== label)
      this.live.textContent = label;
  }
  invalidateCell(row: number, col: number): void {
    this.used = undefined;
    if (row < 0 || col < 0) {
      this.styleCache.clear();
      this.fullDirty = true;
      return;
    }
    this.styleCache.delete(`${row}:${col}`);
    if (this.dirtyCells.length < 100) this.dirtyCells.push([row, col]);
    else this.fullDirty = true;
  }
  /** The next paint redraws the whole viewport (not only the rows of `dirtyCells`): selection moves change the headers. */
  requestFullPaint(): void {
    this.fullDirty = true;
  }
  schedule(layout = false): void {
    if (this.destroyed) return;
    this.layoutDirty ||= layout;
    // The Focus Cell bands follow the active cell, so incremental row repaints must not skip them.
    if (layout) {
      this.used = undefined;
      this.fullDirty = true;
      this.styleCache.clear();
    } else if (
      !this.dirtyCells.length ||
      this.workbook.options.focusCell?.enabled
    )
      this.fullDirty = true;
    if (!this.frame)
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.paint();
        this.interaction?.commentUi.sync();
      });
  }
  dpr = 1;
  sizeCanvas(
    canvas: HTMLCanvasElement,
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): void {
    const dpr = window.devicePixelRatio || 1;
    this.dpr = dpr;
    const w = Math.max(0, Math.round(width * dpr)),
      h = Math.max(0, Math.round(height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  layout(): void {
    layout(this);
  }
  outlineGutter(outline: { getMaxLevel(): number }): number {
    const max = outline.getMaxLevel();
    return max < 0 ? 0 : 21 + 17 * (max + 1);
  }
  /** Hit-test the filter dropdown buttons painted in headers/table headers. */
  filterButtonHit(
    x: number,
    y: number,
  ): { kind: 'table' | 'sheet'; col: number; table?: unknown } | null {
    return filterButtonHit(this, x, y);
  }
  /** Hit-test expand/collapse buttons in the outline gutter. */
  outlineButtonHit(
    x: number,
    y: number,
  ): { axis: 'row' | 'col'; index: number; level?: number } | null {
    return outlineButtonHit(this, x, y);
  }
  /** TASK 158: the trial's `hitTest().outlineHitInfo` for a point in the outline strip. */
  outlineHit(x: number, y: number): OutlineHit | null {
    return outlineHit(this, x, y);
  }
  /** Outline gutter sizes (CSS pixels) for the current sheet. */
  outlineGutters(): { row: number; col: number } {
    return { row: this.rowGutter, col: this.colGutter };
  }
  computeSlots(): void {
    const s = this.sheet!;
    this.rows = axisSlots(
      s._rowLayout(),
      this.headerHeight,
      this.viewHeight,
      this.scrollY,
      this.zoom,
      s.frozenRowCount(),
      s.frozenTrailingRowCount(),
    );
    this.cols = axisSlots(
      s._columnLayout(),
      this.headerWidth,
      this.viewWidth,
      this.scrollX,
      this.zoom,
      s.frozenColumnCount(),
      s.frozenTrailingColumnCount(),
    );
  }
  style(row: number, col: number): Style {
    const key = `${row}:${col}`;
    let style = this.styleCache.get(key);
    if (!style) {
      const sheet = this.sheet!;
      style = sheet.getActualStyle(row, col);
      if (sheet.cellStates._hasAny()) {
        const entries = sheet.cellStates._at(row, col);
        const requested = entries.reduce(
          (mask, entry) => mask | entry.state,
          0,
        );
        let state = 0;
        if (this.hoverCell?.row === row && this.hoverCell.col === col)
          state |= 1;
        if (requested & 2 && !sheet.isValid(row, col, sheet.getValue(row, col)))
          state |= 2;
        if (
          requested & 4 &&
          sheet.options.isProtected &&
          style.locked !== false
        )
          state |= 4;
        if (this.interaction?.editingAt(row, col)) state |= 8;
        if (
          sheet.getActiveRowIndex() === row &&
          sheet.getActiveColumnIndex() === col
        )
          state |= 16;
        if (
          sheet
            .getSelections()
            .some((range) =>
              range
                .normalized(sheet.getRowCount(), sheet.getColumnCount())
                .contains(row, col),
            )
        ) {
          state |= 32;
        }
        for (const entry of entries) {
          if ((entry.state & state) === entry.state)
            Object.assign(style, entry.style);
        }
      }
      this.styleCache.set(key, style);
    }
    return style;
  }
  paint(): void {
    // The trial paints no grey right border for a Gantt chart canvas (the chart body reaches the
    // canvas edge); the 1px border stays (white) so the canvas box geometry is unchanged.
    this.canvas.classList.toggle(
      'gc-gantt-canvas',
      !!this.sheet && '_isGanttSheet' in this.sheet,
    );
    if (this.sheet?.cellStates._hasAny()) this.styleCache.clear();
    paint(this);
  }
  /** Sheet background image: tiled (`repeat`) or stretched into the sheet rect. */
  _paintSheetBackground(
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    option: { layout?: string },
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    _paintSheetBackground(this, ctx, image, option, x, y, width, height);
  }

  /** Dashed page-break lines shown when `isPrintLineVisible()` is on. */
  _paintPrintLines(
    ctx: CanvasRenderingContext2D,
    s: Worksheet,
    right: number,
    bottom: number,
  ): void {
    _paintPrintLines(this, ctx, s, right, bottom);
  }

  _paintImageValue(
    ctx: CanvasRenderingContext2D,
    value: ImageExValue,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    _paintImageValue(this, ctx, value, x, y, w, h);
  }

  /** Cell formulas that produce a barcode: each symbol fits and is clipped to its (merged) cell. */
  paintBarcodes(ctx: CanvasRenderingContext2D): void {
    paintBarcodes(this, ctx);
  }
  readonly _barcodeCells: {
    x: number;
    y: number;
    width: number;
    height: number;
    value: import('./calc/values.ts').BarcodeExValue;
  }[] = [];

  /** Green borders marking the source ranges of camera shapes on this sheet. */
  drawCameraOutlines(): void {
    drawCameraOutlines(this);
  }

  /** Table corner handles (bottom-right triangle) shown when the selection is inside the table. */
  drawTableHandles(): void {
    drawTableHandles(this);
  }
  /** Dotted feedback lines painted while a row/column boundary is dragged (TASK 133): `at` is the
   * dragged edge, `start` the row/column's stationary edge, both in view pixels; unset when idle. */
  resizeGuide?: { row: boolean; start: number; at: number };
  drawResizeGuide(): void {
    drawResizeGuide(this);
  }
  /** Handle rectangles for table resize hit-testing (view pixels). */
  readonly _tableHandles: {
    name: string;
    x: number;
    y: number;
    size: number;
  }[] = [];

  columnEdge(index: number): { position: number } | null {
    const s = this.sheet!;
    const layout = s._columnLayout();
    if (index < 0 || index >= layout.count) return null;
    for (const slot of this.cols)
      if (slot.index === index) return { position: slot.position + slot.size };
    return {
      position:
        this.headerWidth +
        (layout.prefixSum(index + 1) - this.scrollX) * this.zoom,
    };
  }
  rowEdge(index: number): { position: number } | null {
    const s = this.sheet!;
    const layout = s._rowLayout();
    if (index < 0 || index >= layout.count) return null;
    for (const slot of this.rows)
      if (slot.index === index) return { position: slot.position + slot.size };
    return {
      position:
        this.headerHeight +
        (layout.prefixSum(index + 1) - this.scrollY) * this.zoom,
    };
  }

  clipCell(
    ctx: CanvasRenderingContext2D,
    row: AxisSlot,
    col: AxisSlot,
    action: () => void,
  ): void {
    clipCell(this, ctx, row, col, action);
  }
  rangeRect(range: Range, row?: AxisSlot, col?: AxisSlot): Rect {
    const s = this.sheet!,
      rows = s._rowLayout(),
      cols = s._columnLayout();
    const r =
      row ?? this.rows.find((r) => r.index === range.row) ?? this.rows[0];
    const c =
      col ?? this.cols.find((c) => c.index === range.col) ?? this.cols[0];
    if (!r || !c) return { x: 0, y: 0, width: 0, height: 0 };
    return {
      x:
        c.position +
        (cols.prefixSum(range.col) - cols.prefixSum(c.index)) * this.zoom,
      y:
        r.position +
        (rows.prefixSum(range.row) - rows.prefixSum(r.index)) * this.zoom,
      width: cols.sum(range.col, range.colCount) * this.zoom,
      height: rows.sum(range.row, range.rowCount) * this.zoom,
    };
  }
  cellRect(row: number, col: number): Rect {
    const span = this.sheet!.getSpan(row, col);
    return this.rangeRect(span ?? new Range(row, col, 1, 1));
  }
  /** Laid-out visible cell buttons of a cell in host coordinates (identical to the painted ones). */
  cellButtons(row: number, col: number): ButtonRect[] {
    return cellButtons(this, row, col);
  }
  font(style: Style): string {
    const sheet = this.sheet;
    const fonts = sheet ? sheet._themeFonts() : ['Calibri', 'Calibri'];
    // TASK 90: build the canvas value from the style's font PARTS through `canvasFont`, which
    // guarantees a valid CSS shorthand (size in CSS pixels scaled by the zoom, family quoted and
    // never missing). Handing the raw shorthand over was symptom A/B: a family-less `12pt` or a
    // size-less `bold` is invalid for `ctx.font`, Chromium ignores it and the cell is drawn in the
    // previous (default) font.
    const base = canvasFont(
      style,
      1,
      `11pt ${style.themeFont === 'Heading' ? fonts[0] : fonts[1]}`,
    );
    return canvasFont(style, this.zoom, base);
  }
  text(row: number, col: number, value: unknown, style: Style): string {
    return text(this, row, col, value, style);
  }
  drawText(
    ctx: CanvasRenderingContext2D,
    row: number,
    col: number,
    value: unknown,
    style: Style,
    rect: Rect,
    overflow: boolean,
  ): void {
    drawText(this, ctx, row, col, value, style, rect, overflow);
  }
  drawBorders(
    ctx: CanvasRenderingContext2D,
    row: number,
    col: number,
    style: Style,
    rect: Rect,
    span?: Range,
  ): void {
    drawBorders(this, ctx, row, col, style, rect, span);
  }
  drawHyperlinkText(
    ctx: CanvasRenderingContext2D,
    row: number,
    col: number,
    value: unknown,
    style: Style,
    rect: Rect,
    hyperlink: { linkColor?: string; drawUnderline?: boolean },
  ): void {
    const linkStyle = Object.assign(new Style(), style);
    linkStyle.foreColor =
      hyperlink.linkColor ?? (usingThemedDocument() ? '#0563c1' : '#0000ff');
    if (hyperlink.drawUnderline !== false) linkStyle.textDecoration = 1;
    this.drawText(ctx, row, col, value, linkStyle, rect, true);
  }
  drawDataBar(
    ctx: CanvasRenderingContext2D,
    rect: Rect,
    bar: NonNullable<
      ReturnType<Worksheet['conditionalFormats']['_visualFor']>
    >['bar'],
  ): void {
    drawDataBar(this, ctx, rect, bar);
  }
  drawIcon(
    ctx: CanvasRenderingContext2D,
    icon: { iconSetType: number; iconIndex: number; iconOnly: boolean },
    rect: Rect,
  ): number {
    // TASK 56 (measured in `t56-cf-icon-sets` and `m4-icon-sets-gallery`, 20px and 26px rows): the
    // trial anchors the 18x16 icon frame at cell + (1, 2) CSS pixels, independent of row height.
    const z = this.zoom;
    drawIconGlyph(
      ctx,
      icon.iconSetType,
      icon.iconIndex,
      Math.round(rect.x) + z,
      Math.round(rect.y) + 2 * z,
      z,
    );
    return 18 * z;
  }
  drawCommentIndicator(
    ctx: CanvasRenderingContext2D,
    row: number,
    col: number,
    rect: Rect,
  ): void {
    drawCommentIndicator(this, ctx, row, col, rect);
  }
  drawValidationUI(
    ctx: CanvasRenderingContext2D,
    row: number,
    col: number,
    value: unknown,
    rect: Rect,
  ): void {
    drawValidationUI(this, ctx, row, col, value, rect);
  }
  /**
   * Paints the invalid-data highlight of a cell. The highlight type follows the
   * DataValidation.HighlightType enum: circle (0), dog-ear (1) and icon (2);
   * the icon position follows DataValidation.HighlightPosition (top-left …
   * bottom-left, outside-left (4) and outside-right (5)).
   */
  drawValidationHighlight(
    ctx: CanvasRenderingContext2D,
    style: { type?: number; color?: string; position?: number; image?: string },
    rect: Rect,
  ): void {
    drawValidationHighlight(this, ctx, style, rect);
  }
  drawFilterButtons(ctx: CanvasRenderingContext2D): void {
    drawFilterButtons(this, ctx);
  }
  drawHeaders(ctx: CanvasRenderingContext2D): void {
    drawHeaders(this, ctx);
  }
  drawOutlineButton(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    expand: boolean,
  ): void {
    drawOutlineButton(this, ctx, x, y, expand);
  }
  drawOutlines(ctx: CanvasRenderingContext2D): void {
    drawOutlines(this, ctx);
  }
  drawFreezeLines(ctx: CanvasRenderingContext2D): void {
    const s = this.sheet!;
    ctx.fillStyle = resolveColor(s.options.frozenlineColor);
    // Keep the axis entries as heterogeneous tuples for destructuring.
    for (const [slots, count, trailing, isRow] of [
      [this.rows, s.frozenRowCount(), s.frozenTrailingRowCount(), true],
      [this.cols, s.frozenColumnCount(), s.frozenTrailingColumnCount(), false],
    ] as const) {
      const axis = isRow ? s._rowLayout() : s._columnLayout();
      for (const boundary of [
        count ? slots.find((slot) => slot.index >= count)?.min : undefined,
        trailing
          ? slots.find((slot) => slot.index >= axis.count - trailing)?.min
          : undefined,
      ])
        if (boundary !== undefined)
          ctx.fillRect(
            isRow ? 0 : boundary - 1,
            isRow ? boundary - 1 : 0,
            isRow ? this.viewWidth : 1,
            isRow ? 1 : this.viewHeight,
          );
    }
  }
  drawSelection(): void {
    drawSelection(this);
  }
  panes(slots: AxisSlot[]): { min: number; max: number }[] {
    return [
      ...new Map(
        slots.map((slot) => [slot.min, { min: slot.min, max: slot.max }]),
      ).values(),
    ];
  }
  drawTabs(): void {
    const ctx = this.tabContext,
      options = this.workbook.options;
    if (!options.tabStripVisible) {
      this.tabStripOverflow = false;
      return;
    }
    this.tabHits = [];
    if (this.tabVertical) this.drawVerticalTabs(ctx);
    else this.drawHorizontalTabs(ctx, this.tabPosition === 1);
  }
  /** Horizontal strip. The trial mirrors the bottom strip's rows for Top and shifts its controls 15px left. */
  drawHorizontalTabs(ctx: CanvasRenderingContext2D, top: boolean): void {
    drawHorizontalTabs(this, ctx, top);
  }
  /** Left/Right strip: 22px tab pitch, horizontal text, accent bar on the outer edge. */
  drawVerticalTabs(ctx: CanvasRenderingContext2D): void {
    drawVerticalTabs(this, ctx);
  }
  scrollControl(vertical: boolean): ScrollControl {
    return scrollControl(this, vertical);
  }
  updateScrollbars(): void {
    updateScrollbars(this);
  }
  /** Sheet pixels the scrollable pane actually shows: viewport minus chrome minus the frozen
   *  blocks (TASK 90 C round 2, the trial's frozen-bar measurements). */
  visibleExtent(vertical: boolean): number {
    return visibleExtent(this, vertical);
  }
  /** Total content extent (sheet pixels) the scrollbar covers, beyond the frozen blocks. */
  scrollRange(vertical: boolean): number {
    return scrollRange(this, vertical);
  }
  /** Largest scroll offset (pixels, relative to the frozen line): the trial lets the drag scroll
   *  until the LAST row/column sits at the pane origin (drag to the track end -> topRow 199 of a
   *  200-row sheet, `.probe/t90/scroll2-r2.json` dragMax); `scrollbarMaxAlign` instead keeps the
   *  last full page visible. Before TASK 90 C round 2 the clamp ignored the frozen block, so a
   *  long drag on a frozen sheet scrolled PAST the content and the viewport degraded to row 0. */
  maxScroll(vertical: boolean): number {
    return maxScroll(this, vertical);
  }
  scrollTotal(axis: AxisLayout, vertical: boolean): number {
    return scrollTotal(this, axis, vertical);
  }
  scroll(vPixels: number, hPixels: number): void {
    this.setScroll(this.scrollX + hPixels, this.scrollY + vPixels);
  }
  /** TASK 90 C: the trial's wheel step is a whole-item step, not a pixel step — measured
   *  `.probe/t90/wheel3-r1.json`: with explicit 40px rows and 120px columns one wheel event moves
   *  exactly 3 rows (or 3 columns for deltaX / shift+wheel) whatever deltaY is (1, 4, 20, 100, 400,
   *  1200 all give +3; -100 gives -3). A pixel-accumulator ignores the small deltas a touchpad
   *  sends: ours scrolled 0 rows for deltaY 1..20, which is the user's "the wheel does not scroll".
   *  Moves the scroll offset to the edge of the item `count` steps away from the first scrollable
   *  row/column, so the viewport origin lands exactly on an item boundary like the trial's. */
  scrollItems(vertical: boolean, count: number): void {
    scrollItems(this, vertical, count);
  }
  setScroll(x: number, y: number): void {
    setScroll(this, x, y);
  }
  showCell(row: number, col: number, vertical = 3, horizontal = 3): void {
    showCell(this, row, col, vertical, horizontal);
  }
  hitTest(
    x: number,
    y: number,
  ): { row: number; col: number; sheetArea: number } | null {
    if (x < 0 || y < 0 || x >= this.viewWidth || y >= this.viewHeight)
      return null;
    const row =
      y < this.headerHeight
        ? -1
        : this.rows.find(
            (r) =>
              y >= Math.max(r.min, r.position) &&
              y < Math.min(r.max, r.position + r.size),
          )?.index;
    const col =
      x < this.headerWidth
        ? -1
        : this.cols.find(
            (c) =>
              x >= Math.max(c.min, c.position) &&
              x < Math.min(c.max, c.position + c.size),
          )?.index;
    if (row === undefined || col === undefined) return null;
    let sheetArea = 3;
    if (row < 0 && col < 0) sheetArea = 0;
    else if (row < 0) sheetArea = 1;
    else if (col < 0) sheetArea = 2;
    return { row, col, sheetArea };
  }
  destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    this.abort.abort();
    this.interaction.destroy();
    this.root.remove();
  }
}
