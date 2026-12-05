import { element } from '../rendering-geometry.ts';
import type { Workbook } from '../workbook.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function installTabSplitter(
  renderer: WorkbookRenderer,
  workbook: Workbook,
): void {
  const splitter = element('div', 'gc-hscrollbar-splitter', renderer.root);
  splitter.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    // Synthetic pointer ids (dev probes/e2e helpers) have no active pointer to capture; the drag
    // still works via the window-level move/up listeners below.
    try {
      splitter.setPointerCapture(e.pointerId);
    } catch {
      /* not an active pointer */
    }
    const move = (event: PointerEvent) => {
      if (renderer.tabPosition !== 0) return;
      const x = event.clientX - renderer.root.getBoundingClientRect().left;
      workbook.options.tabStripRatio = Math.max(
        0.1,
        Math.min(0.9, x / renderer.viewWidth),
      );
      renderer.schedule(true);
    };
    splitter.addEventListener('pointermove', move);
    splitter.addEventListener(
      'pointerup',
      () => splitter.removeEventListener('pointermove', move),
      { once: true },
    );
  });
}
