import type {
  Cell,
  GanttChartApi,
  GanttHit,
  GridHit,
} from './interaction-types.ts';
import type { Worksheet } from './worksheet.ts';
import type { WorkbookRenderer } from './rendering.ts';
import { Range } from './primitives.ts';
import type { LiveWorkbookOptions } from './sheet-common.ts';
import type { PastedCell } from './features/paste-excel.ts';
import type { MenuItemData } from './features/context-menu.ts';
import type { ButtonRect } from './features/cell-extras.ts';
/** Private method signatures of the original class. */
export interface InteractionPrivateMethods {
  info(
    cell: Cell,
    sheetArea?: number,
  ): {
    sheet: Worksheet;
    sheetName: string;
    row: number;
    col: number;
    sheetArea: number;
  };
  point(event: MouseEvent): { x: number; y: number };
  rootPoint(event: MouseEvent): { x: number; y: number };
  hit(event: MouseEvent): GridHit | null;
  tabHit(
    clientX: number,
    clientY: number,
  ): WorkbookRenderer['tabHits'][number] | undefined;
  tabHover(event: PointerEvent): void;
  clearTabHover(): void;
  tabDropEdge(along: number): number | undefined;
  showTabDragFeedback(event: PointerEvent): void;
  hideTabDragFeedback(): void;
  dropTab(event: PointerEvent): void;
  registerCommands(): void;
  selectAllCycle(): void;
  currentRegion(row: number, col: number): Range;
  insertDateChord(): void;
  _protectedCellAlert(): void;
  editorLineBox(font: string): number;
  renderFormulaOverlay(): void;
  drawReference(first: Cell, last: Cell, color: string, solid?: boolean): void;
  commitFillSelection(): void;
  parseText(text: string, row: number, col: number): unknown;
  selectedFloatingObjects(): Array<{
    owner: { all?: () => unknown[]; remove?: (name: string) => unknown };
    object: { name?: () => unknown };
  }>;
  removeSelectedFloatingObjects(): boolean;
  keydown(event: KeyboardEvent): void;
  isForeignEditable(target: EventTarget | null): boolean;
  keypress(event: KeyboardEvent): void;
  _fillSelection(vertical: boolean): void;
  _translateFormula(formula: string, dr: number, dc: number): string;
  moveActiveInBlock(dr: number, dc: number): boolean;
  cycleInBlock(
    r0: number,
    c0: number,
    rn: number,
    cn: number,
    dr: number,
    dc: number,
  ): boolean;
  pageStep(top: number): { visible: number; index: number };
  pageBack(top: number, want: number): number;
  pageScroll(direction: 1 | -1, extend: boolean): void;
  selectTo(
    row: number,
    col: number,
    extend: boolean,
    multi?: boolean,
    via?: 'key' | 'click' | 'page',
    silent?: boolean,
  ): void;
  applySelectionUnit(): void;
  resizeHit(
    event: MouseEvent,
  ): { row: boolean; index: number; pixel: number } | undefined;
  handleHit(event: MouseEvent): 'fill' | 'move' | undefined;
  canPoint(): boolean;
  pointAt(anchor: Cell, last: Cell, append?: boolean): void;
  startTouchPress(x: number, y: number): void;
  cancelTouchPress(): void;
  beginPinch(): void;
  pinchMove(): void;
  stopInertia(): void;
  startInertia(v: { vx: number; vy: number } | undefined): void;
  registerTap(x: number, y: number, time: number): void;
  performTouchSelection(
    hit: { row: number; col: number; sheetArea: number },
    x: number,
    y: number,
  ): void;
  clickSpanSelection(span: Range): void;
  pointerDown(event: PointerEvent): void;
  showMenu(x: number, y: number, items: [string, () => void][]): void;
  validationDropdownAt(row: number, col: number, x: number, y: number): boolean;
  openValidationDropdown(row: number, col: number): void;
  applyValidationChoice(row: number, col: number, text: string): void;
  _dvRestore(pending: {
    sheet: Worksheet;
    row: number;
    col: number;
    previous: { value: unknown; formula: string | null };
  }): void;
  itemIndexAt(
    rect: { x: number; width: number },
    x: number,
    count: number,
  ): number;
  handleM4Hit(hit: { row: number; col: number }, x: number, y: number): boolean;
  pointerMove(event: PointerEvent): void;
  ganttApi(): GanttChartApi | undefined;
  ganttChartHit(
    x: number,
    y: number,
  ): { api: GanttChartApi; hit: GanttHit } | undefined;
  showGanttTip(hit: GanttHit, x: number, y: number, dragging?: boolean): void;
  hideGanttTip(): void;
  pointerUp(event: PointerEvent): void;
  tableHandleHit(x: number, y: number): { name: string } | null;
  recordTableResize(name: string, previous: Range, next: Range): void;
  recordResize(
    row: boolean,
    index: number,
    previous: number,
    next: number,
  ): void;
  doubleClick(event: MouseEvent): void;
  doubleClickFill(): void;
  sheetList(hidden?: boolean): void;
  renameTab(event: MouseEvent): void;
  copy(event: ClipboardEvent | null, cut: boolean): void;
  copyHtml(
    range: Range,
    headers: { rowHeaders: boolean; colHeaders: boolean; texts?: string[][] },
  ): string;
  workbookOptions(): LiveWorkbookOptions;
  paste(event: ClipboardEvent): void;
  pasteTarget(clip: { range: Range }, cut: boolean): Range;
  _pasteCells(range: Range, values: string[][], cells?: PastedCell[][]): void;
  undoableMutation(
    name: string,
    ranges: Range[],
    mutate: () => void,
    redoReportsNothing?: boolean,
  ): void;
  clearValues(): void;
  clearCopy(): void;
  _commentCopyReset(_row: number, _col: number): void;
  commentBoxCovers(
    cell: { row: number; col: number },
    x: number,
    y: number,
  ): boolean;
  fill(source: Range, end: Cell, copy?: boolean): void;
  move(source: Range, dr: number, dc: number): void;
  contextMenu(event: MouseEvent): void;
  menuCommand(item: MenuItemData, options: unknown, event: MouseEvent): void;
  closeMenu(): void;
  cellButtonAt(
    row: number,
    col: number,
    x: number,
    y: number,
  ): ButtonRect | undefined;
  activateCellButton(row: number, col: number, index: number): void;
}
