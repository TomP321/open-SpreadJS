import type { CommentUiFacade } from '../designer-api.ts';

/* ------------------------------------------------------ worksheet bridge --- */

/** Renderer view of the workbook (our core's `WorkbookRenderer`, the members the designer reads). */
export interface SheetView {
  scrollX: number;
  scrollY: number;
  zoom: number;
  headerWidth: number;
  headerHeight: number;
  viewportX: number;
  viewportY: number;
  /** Pixel width/height of the whole grid surface (canvas incl. the header strips) —
   *  the fallback viewport the Zoom To Selection command measures on headless hosts (TASK 75). */
  viewWidth?: number;
  /** Pixel height of the grid viewport (below it come the sheet tabs). */
  viewHeight?: number;
  /** Grid hit test for a pixel point (context-menu target resolution). */
  hitTest?(x: number, y: number): { row: number; col: number } | null;
  /** Interaction controller: the threaded-comment overlay API lives here, and (TASK 108) the
   *  answers of the data-validation alert: OK re-focuses the open editor, Cancel discards it. */
  interaction?: {
    commentUi?: CommentUiFacade;
    validationRetry?(): void;
    validationCancel?(): void;
    /** Put the keyboard focus back on the grid's keyboard sink (used after a ribbon command:
     *  TASK 157 `.probe/t157/k26-autosum-block.mjs` — the trial's document.activeElement stays
     *  the core grid's sink after a ribbon click, so the keys typed next reach the grid). */
    focusKeyboard?(): void;
    /** Push the formula bar's text into the open cell editor (TASK 156 item 3: live mirror; the
     *  core's own `FormulaTextBox` calls the same member). */
    updateFromFormulaBar?(
      value: string,
      input: HTMLElement,
      caret: number,
    ): void;
  };
  /** Queue a repaint of this sheet (used after moving a chart onto another sheet). */
  schedule?: () => void;
}
