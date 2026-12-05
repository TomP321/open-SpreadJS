import type { InteractionState } from './interaction-state.ts';
import type { WorkbookRenderer } from './rendering.ts';
import { Events } from './events.ts';
export function bindTabs(
  this: InteractionState,
  view: WorkbookRenderer,
  tabs: HTMLCanvasElement,
  editor: HTMLTextAreaElement,
  signal: AbortSignal,
): void {
  tabs.addEventListener(
    'pointerdown',
    (event) => {
      const hit = this.tabHit(event.clientX, event.clientY);
      if (!hit) return;
      const pointing = hit.index >= 0 && this.canPoint();
      if (!pointing && !this.endEdit()) return;
      if (pointing) event.preventDefault();
      const wb = view.workbook;
      switch (hit.index) {
        case -4:
          event.stopPropagation();
          this.sheetList();
          break;
        case -1:
          wb.addSheet(wb.getSheetCount());
          wb.setActiveSheetIndex(wb.getSheetCount() - 1);
          break;
        // TASK 110 trial: every cluster button moves startSheetIndex by one sheet (clamped); the left
        // arrows work even when nothing is hidden (the clamp turns them into a no-op, like the trial).
        case -2:
        case -5:
          wb.startSheetIndex(Math.max(0, wb.startSheetIndex() - 1));
          wb.repaint();
          break;
        // TASK 161 (`.probe/t161/tabs4.mjs`, 10 sheets, 12 clicks on the next arrow, both sides): the trial stops scrolling as soon as every
        // remaining tab fits the strip (startSheetIndex 4, the arrow turns grey); ours walked on until the last tab stood alone (9).
        case -3:
        case -6:
          if (view.tabStripOverflow) {
            wb.startSheetIndex(
              Math.min(wb.getSheetCount() - 1, wb.startSheetIndex() + 1),
            );
            wb.repaint();
          }
          break;
        default:
          wb._emit(Events.SheetTabClick, {
            sheet: wb.getSheet(hit.index),
            sheetName: wb.getSheet(hit.index).name(),
            sheetTabIndex: hit.index,
          });
          wb.setActiveSheetIndex(hit.index);
          if (event.button === 0) {
            this.tabDrag = hit.index;
            this.tabPointerX = event.clientX;
            this.tabPointerY = event.clientY;
            try {
              tabs.setPointerCapture(event.pointerId);
            } catch {
              /* no active pointer capture (synthetic ids, jsdom, older browsers) — the window-level move/up path still works */
            }
          }
      }
      if (pointing) {
        this.pointReference = undefined;
        this.positionEditor();
        (this.formulaBar ?? editor).focus();
      } else if (this.menu) this.menu.focus();
      else this.focusKeyboard();
    },
    { signal },
  );
  tabs.addEventListener(
    'pointermove',
    (event) => {
      this.showTabDragFeedback(event);
      this.tabHover(event);
    },
    { signal },
  );
  tabs.addEventListener('pointerleave', () => this.clearTabHover(), { signal });
  tabs.addEventListener(
    'pointerup',
    (event) => {
      const moved = view.tabVertical
        ? event.clientY - this.tabPointerY
        : event.clientX - this.tabPointerX;
      if (
        this.tabDrag !== undefined &&
        Math.abs(moved) > 5 &&
        view.workbook.options.allowSheetReorder
      )
        this.dropTab(event);
      this.tabDrag = undefined;
      this.hideTabDragFeedback();
    },
    { signal },
  );
  tabs.addEventListener(
    'pointercancel',
    () => {
      this.tabDrag = undefined;
      this.hideTabDragFeedback();
    },
    { signal },
  );
  signal.addEventListener('abort', () => this.hideTabDragFeedback());
  tabs.addEventListener('dblclick', (event) => this.renameTab(event), {
    signal,
  });
}
