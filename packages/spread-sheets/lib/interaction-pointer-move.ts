import { moveGridDrag } from './interaction-move-grid-drag.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPointerMoveMethods = {
  pointerMove(event: PointerEvent): void {
    if (this.pointDragging && this.pointReference) {
      const hit = this.hit(event);
      if (hit) {
        const anchor = this.pointReference.anchor;
        const last = {
          row: anchor.row < 0 ? -1 : Math.max(0, hit.row),
          col: anchor.col < 0 ? -1 : Math.max(0, hit.col),
        };
        this.pointAt(anchor, last);
      }
      return;
    }
    const { x, y } = this.point(event),
      s = this.view.sheet;
    if (!s) return;
    if (this.ganttDrag) {
      const gantt = this.ganttApi();
      if (gantt) {
        if (this.ganttDrag.hit.zone === 'link') {
          gantt._chartPreview = { task: this.ganttDrag.hit.task, x, y };
          this.view.schedule();
        }
        this.showGanttTip(this.ganttDrag.hit, x, y, true);
      }
      return;
    }
    // TASK 131: keep the live touch positions for the pinch gesture.
    if (
      event.pointerType === 'touch' &&
      this.touchPointers.has(event.pointerId)
    ) {
      this.touchPointers.set(event.pointerId, { x, y });
      if (this.pinch) {
        this.pinchMove();
        return;
      }
    }
    if (this.touch) {
      if (Math.abs(x - this.touch.x) + Math.abs(y - this.touch.y) > 4) {
        this.cancelTouchPress();
        this.touchTap = undefined; // it became a pan, not a tap: no selection change on release
        const v = this.touchVelocity ?? { vx: 0, vy: 0, t: event.timeStamp };
        const dt = Math.max(1, event.timeStamp - v.t);
        // Scroll-space velocity: pulling the finger up (y decreasing) must scroll DOWN (+).
        this.touchVelocity = {
          vx: v.vx * 0.6 + ((this.touch.x - x) / dt) * 0.4,
          vy: v.vy * 0.6 + ((this.touch.y - y) / dt) * 0.4,
          t: event.timeStamp,
        };
        this.view.scroll(
          (this.touch.y - y) / this.view.zoom,
          (this.touch.x - x) / this.view.zoom,
        );
        this.touch = { x, y, moved: true };
      }
      return;
    }
    const drag = this.drag;
    if (!drag) {
      const ganttHit = this.ganttChartHit(x, y);
      if (ganttHit) {
        // Hovering the Gantt chart part: zone cursor + info tooltip, no grid hover.
        if (this.view.hoverCell) {
          this.view.hoverCell = undefined;
          this.view.schedule();
        }
        this.view.overlay.style.cursor = ganttHit.api._ganttCursorFor(
          ganttHit.hit.zone,
        );
        this.showGanttTip(ganttHit.hit, x, y);
        return;
      }
      this.hideGanttTip();
      const hoverHit = this.view.hitTest(x, y);
      const previousCell = this.view.hoverCell;
      this.view.hoverCell =
        hoverHit &&
        hoverHit.sheetArea === 3 &&
        hoverHit.row >= 0 &&
        hoverHit.col >= 0
          ? { row: hoverHit.row, col: hoverHit.col }
          : undefined;
      if (
        s.cellStates._hasAny() &&
        (previousCell?.row !== this.view.hoverCell?.row ||
          previousCell?.col !== this.view.hoverCell?.col)
      )
        this.view.schedule();
      const hoverButton =
        hoverHit && hoverHit.row >= 0 && hoverHit.col >= 0
          ? this.cellButtonAt(hoverHit.row, hoverHit.col, x, y)
          : undefined;
      const previousHover = this.view.hoverButton;
      this.view.hoverButton = hoverButton
        ? {
            row: hoverHit!.row,
            col: hoverHit!.col,
            index: hoverButton.button.index,
          }
        : undefined;
      const changed =
        !!this.view.hoverButton !== !!previousHover ||
        (this.view.hoverButton &&
          previousHover &&
          (this.view.hoverButton.row !== previousHover.row ||
            this.view.hoverButton.col !== previousHover.col ||
            this.view.hoverButton.index !== previousHover.index));
      if (changed) this.view.schedule();
      // TASK 133: the trial shows the plain arrow (`default`) over cell buttons too — not the hand.
      const overlayStyle = this.view.overlay.style;
      let cursor: string;
      switch (true) {
        case !!this.tableHandleHit(x, y):
          cursor = 'se-resize';
          break;
        case !!this.resizeHit(event):
          cursor = this.resizeHit(event)!.row ? 'row-resize' : 'col-resize';
          break;
        case this.handleHit(event) === 'fill':
          cursor = 'crosshair';
          break;
        case this.handleHit(event) === 'move':
          cursor = 'move';
          break;
        default:
          cursor = 'default'; // the official shows the plain arrow over cells and headers (measured), not the Excel-style cell cross
      }
      overlayStyle.cursor = cursor;
      const hit = this.view.hitTest(x, y);
      if (hit && hit.row >= 0 && hit.col >= 0 && hit.sheetArea === 3) {
        this.commentUi.hover(hit.row, hit.col);
        // TASK 136 (battery keys ui-comment-date, ui-cobj-hl, probe armsprobe P3): the trial's
        // comment becomes click-active when the pointer makes it visible over its anchor cell.
        if (s.comments.get(hit.row, hit.col))
          this.armedComment = { row: hit.row, col: hit.col };
      } else this.commentUi.hoverOut();
      return;
    }
    moveGridDrag.call(this, s, drag, x, y);
  },
} satisfies ThisType<InteractionState>;
