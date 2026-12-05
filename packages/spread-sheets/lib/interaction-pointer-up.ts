import { hitButton } from './features/cell-extras.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPointerUpMethods = {
  pointerUp(event: PointerEvent): void {
    if (this.pointDragging) {
      this.pointDragging = false;
      (this.formulaBar ?? this.view.editor).focus();
      return;
    }
    if (this.ganttDrag) {
      const { hit, fromX } = this.ganttDrag;
      this.ganttDrag = undefined;
      const gantt = this.ganttApi();
      if (gantt) {
        if (hit.zone === 'link') {
          gantt._chartPreview = undefined;
          this.view.schedule();
        }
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
      if (over && over.button.index === press.index)
        this.activateCellButton(press.row, press.col, press.index);
    }
    // TASK 131: touch pointer-up lifecycle (pinch end, then tap-select vs fling-scroll).
    if (event.pointerType === 'touch') {
      this.touchPointers.delete(event.pointerId);
      if (this.pinch) {
        if (this.touchPointers.size < 2) {
          this.pinch = undefined;
          const left = [...this.touchPointers.values()][0];
          if (left) {
            // one finger left: it becomes a fresh pan origin, never a tap
            this.touch = { x: left.x, y: left.y, moved: true };
            this.touchVelocity = { vx: 0, vy: 0, t: event.timeStamp };
          } else {
            this.touch = undefined;
          }
        }
        return;
      }
      const gesture = this.touch;
      const tap = this.touchTap;
      const velocity = this.touchVelocity;
      this.touch = undefined;
      this.touchTap = undefined;
      this.touchVelocity = undefined;
      this.cancelTouchPress();
      if (gesture) {
        if (gesture.moved) this.startInertia(velocity);
        else if (tap && !this.touchPressFired) {
          this.performTouchSelection(tap.hit, tap.x, tap.y);
          this.registerTap(tap.x, tap.y, event.timeStamp);
        }
      }
      return; // a touch gesture never falls through to the mouse drag handling below
    }
    const drag = this.drag;
    this.drag = undefined;
    this.touch = undefined;
    this.cancelTouchPress();
    if (this.view.resizeGuide) {
      this.view.resizeGuide = undefined;
      this.view.schedule();
    }
    if (!drag) return;
    switch (drag.kind) {
      case 'resizeRow':
      case 'resizeCol': {
        const s = this.view.sheet!,
          row = drag.kind === 'resizeRow',
          index = row ? drag.start.row : drag.start.col;
        const next =
          (row ? s.getRowHeight(index) : s.getColumnWidth(index)) ?? 0;
        this.recordResize(row, index, drag.initial, next);
        break;
      }
      case 'fill':
        this.fill(drag.range, drag.last, event.ctrlKey);
        break;
      case 'move':
        this.move(
          drag.range,
          drag.last.row - drag.start.row,
          drag.last.col - drag.start.col,
        );
        break;
      case 'resizeTable':
        if (drag.original && !drag.original.equals(drag.range))
          this.recordTableResize(String(drag.table), drag.original, drag.range);
        break;
    }
    this.view.overlay.title = '';
  },
} satisfies ThisType<InteractionState>;
