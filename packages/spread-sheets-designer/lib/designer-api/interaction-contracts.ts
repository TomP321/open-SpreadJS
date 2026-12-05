import type { SelectionRange, Worksheet } from '../core-internals.ts';

/** Right-dock stack panes (TASK 77): the Selection pane, the threaded comments panel and the PivotTable field list. */
export type DockPane = 'threaded' | 'selection' | 'pivot';

export interface DesignerEvents {
  [key: string]: ((...args: unknown[]) => void)[];
}

/** Payload of a right-click on the sheet area / row / col / corner / tab / object. */
/** TASK 110: `tabIndex` is the workbook sheet index of the sheet TAB that was right-clicked
 *  (from the core's public `hitTest` → `tabStripHitInfo.sheetTab.sheetIndex`). Every tab-menu
 *  action applies to that sheet, not to the active one — the official trial hides/renames/
 *  inserts-before/deletes the CLICKED tab (measured with clicked tab ≠ active sheet). */
export interface ContextMenuState {
  x: number;
  y: number;
  kind: 'cell' | 'row' | 'col' | 'corner' | 'tab' | 'shape' | 'chart';
  row: number;
  col: number;
  objectName?: string;
  tabIndex?: number;
}

/** Payload of an open ribbon dropdown, anchored at the control's client rect.
 *  TASK 156: `parent` keeps the popup that opened THIS one (a split button inside an open
 *  group flyout) — the trial shows both popups at once, so the renderer draws the whole chain. */
export interface RibbonMenuState {
  command: string;
  anchor: DOMRect;
  level: number;
  nonce: number;
  parent?: RibbonMenuState;
}

/** Set while a ribbon/gallery command waits for the user to drag a rectangle on the sheet. */
export interface DrawTool {
  kind: 'shape' | 'textBox' | 'formControl' | 'range';
  galleryId?: string;
  controlId?: string;
  onDone?: (box: {
    x: number;
    y: number;
    width: number;
    height: number;
  }) => void;
}

/** Surface of the core comment overlay used by designer commands. */
export interface CommentUiFacade {
  openThread(): void;
  insertComment(): void;
  editComment(): void;
  deleteThread(): void;
  toggleComments(): void;
  stepThread(next: boolean): unknown;
  commit(): void;
}

/** One copied cell of the designer clipboard. */
export interface ClipCell {
  value: unknown;
  formula: string | null;
  style: unknown;
}

/** Designer clipboard payload (a copied rectangle of the active sheet). */
export interface ClipboardData {
  cells: ClipCell[][];
  cut: boolean;
  sheet: Worksheet;
  range: SelectionRange;
}
