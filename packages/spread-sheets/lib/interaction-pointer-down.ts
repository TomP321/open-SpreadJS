import { isMacPlatform } from './interaction-platform.ts';
import { hitTableOutline } from './interaction-hit-table-outline.ts';
import { beginGridDrag } from './interaction-begin-grid-drag.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPointerDownMethods = {
  pointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    /* TASK 143 (Mac mouse battery `m-ctrlclick-menu`/`m-ctrl-drag`, measured on the official Mac
     * build): Ctrl+click and Ctrl+drag are completely INERT there (no menu, no selection change,
     * no events) — unlike Windows where Ctrl is the multi-select modifier. Cmd is the Mac
     * multi-select modifier; on a Windows page Cmd behaves like a plain click (foreign). */
    const macGesture = isMacPlatform();
    const multiKey = macGesture
      ? event.metaKey && !event.ctrlKey
      : event.ctrlKey && !event.metaKey;
    if (macGesture && event.ctrlKey && !event.metaKey) return;
    // Clicking anywhere on the sheet drops the selection of floating objects/pictures (official behavior).
    const clickedSheet = this.view.sheet;
    if (clickedSheet)
      for (const item of [
        ...clickedSheet.floatingObjects.all(),
        ...clickedSheet.pictures.all(),
        ...(clickedSheet.shapes?.all() ?? []),
      ])
        if (item.isSelected()) item.isSelected(false);
    if (this.canPoint()) {
      const hit = this.hit(event);
      if (hit && (hit.row >= 0 || hit.col >= 0)) {
        event.preventDefault();
        this.view.overlay.setPointerCapture(event.pointerId);
        /* TASK 155 item 2 (probe `.probe/t155/point-trial.json`, trial `point_shift`): while a
         * formula reference is being pointed, SHIFT+click does not start a NEW single reference —
         * it EXTENDS the one just pointed, from its anchor to the clicked cell: typing `=SUM(` in
         * J4, clicking C2 and SHIFT+clicking C4 edits the text to `=SUM(C2:C4` (a plain second
         * click replaces it with `C4`; click+drag already extended). The arrow-key pointing path
         * already used this anchor rule (`keydown` above). */
        if (event.shiftKey && this.pointReference) {
          const anchor = this.pointReference.anchor;
          this.pointAt(anchor, hit);
        } else this.pointAt(hit, hit, event.ctrlKey || event.metaKey);
        this.pointDragging = true;
        return;
      }
    }
    if (!this.endEdit()) return;
    this.closeMenu();
    event.preventDefault();
    this.focusKeyboard();
    this.view.overlay.setPointerCapture(event.pointerId);
    {
      const gp = this.point(event);
      const ganttHit = this.ganttChartHit(gp.x, gp.y);
      if (ganttHit) {
        // Gantt chart part: the taskbar under the pointer takes the gesture (no grid selection).
        this.ganttDrag = { hit: ganttHit.hit, fromX: gp.x, fromY: gp.y };
        this.hideGanttTip();
        if (ganttHit.hit.zone === 'link') {
          ganttHit.api._chartPreview = {
            task: ganttHit.hit.task,
            x: gp.x,
            y: gp.y,
          };
          this.view.schedule();
        }
        return;
      }
    }
    const hit = this.hit(event),
      s = this.view.sheet;
    if (!hit || !s) return;
    this.commentUi.commit(hit.row, hit.col);
    if (hit.row >= 0 && hit.col >= 0 && hit.sheetArea === 3) {
      this.commentUi.reveal(hit.row, hit.col);
      if (s.comments.get(hit.row, hit.col))
        this.armedComment = { row: hit.row, col: hit.col };
    }
    const { x, y } = this.point(event);
    // TASK 136 (battery keys ui-comment-date-copy, ui-comment-hl, ui-cobj-hl, ui-comment-date;
    // `.probe/t136/batt4-official.json`): after a comment's anchor cell was clicked the trial
    // keeps that comment active — its box occupies the region right of the anchor (measured
    // corners: +17/-16, box w+2/h+2). A plain click landing there while a COPY (not a cut) is
    // pending resets the internal clipboard with ClipboardChanging(action 3, ranges=[source],
    // empty copyData, cancelable); the following Ctrl+V then pastes from the OS clipboard only.
    if (
      this.clipboard &&
      !this.cut &&
      this.armedComment &&
      this.commentBoxCovers(this.armedComment, x, y)
    )
      this._commentCopyReset(this.armedComment.row, this.armedComment.col);
    if (hitTableOutline.call(this, s, hit, x, y)) return;
    beginGridDrag.call(this, event, s, hit, x, y, multiKey);
  },
} satisfies ThisType<InteractionState>;
