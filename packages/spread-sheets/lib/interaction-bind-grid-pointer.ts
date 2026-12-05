import type { InteractionState } from './interaction-state.ts';
import type { WorkbookRenderer } from './rendering.ts';
export function bindGridPointer(
  this: InteractionState,
  view: WorkbookRenderer,
  root: HTMLDivElement,
  overlay: HTMLCanvasElement,
  signal: AbortSignal,
): void {
  root.addEventListener('keydown', (event) => this.keydown(event), { signal });
  overlay.addEventListener('pointerdown', (event) => this.pointerDown(event), {
    signal,
  });
  overlay.addEventListener('pointermove', (event) => this.pointerMove(event), {
    signal,
  });
  overlay.addEventListener(
    'pointerleave',
    () => {
      if (view.hoverCell) {
        view.hoverCell = undefined;
        view.schedule();
      }
      this.hideGanttTip();
      view.overlay.style.cursor = '';
    },
    { signal },
  );
  overlay.addEventListener('pointerup', (event) => this.pointerUp(event), {
    signal,
  });
  overlay.addEventListener(
    'pointercancel',
    (event) => {
      this.drag = undefined;
      this.touch = undefined;
      this.cancelTouchPress();
      if (this.view.resizeGuide) {
        this.view.resizeGuide = undefined;
        this.view.schedule();
      }
      // TASK 131: dropped touch pointers must not leave a stale pinch/tap gesture behind.
      this.touchPointers.delete(event.pointerId);
      if (this.touchPointers.size < 2) this.pinch = undefined;
      this.touchTap = undefined;
      this.touchVelocity = undefined;
      this.stopInertia();
    },
    { signal },
  );
  overlay.addEventListener('dblclick', (event) => this.doubleClick(event), {
    signal,
  });
}
