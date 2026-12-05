import type { AxisLayout } from '../structures.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function updateScrollbars(renderer: WorkbookRenderer): void {
  // Preserve the scrollbar/boolean tuple positions for destructuring.
  for (const [bar, vertical] of [
    [renderer.vertical, true],
    [renderer.horizontal, false],
  ] as const) {
    const length = Math.max(
      0,
      (vertical ? renderer.viewHeight : renderer.hscrollExtent) - 30,
    );
    // TASK 90 C round 2: the scroll pane's visible extent EXCLUDES the frozen blocks. The trial
    // thumb measured 15x12 on the plain 221px track but 15x10 when 3 rows are frozen
    // (`.probe/t90/scroll2-r2.json` dom dumps) — it shrinks the thumb for the scrollable pane
    // only; ours kept the whole viewport and drew 12px in both cases.
    const total = renderer.scrollRange(vertical),
      visible = renderer.visibleExtent(vertical);
    /* TASK 90 C round 4 (`.probe/t90/hfit-r3.json`, trial thumbs rows5 41 / rows20 12 /
     * rows40 10 / frozen 10; ours with the old `total + visible - defaultSize` denominator got
     * 42): the trial sizes the thumb `floor(track * visible / (visible + content))`, floored at
     * 10 px. Horizontal still lands 1-3 px off the trial on extreme column widths (trial 333 vs
     * ours 330 at 10px columns, 98 vs 106 at 120px) — recorded in STATUS as the remaining
     * sub-pixel-fit gap; the drag trails are quantized in ITEM units so they stay aligned. */
    const size = Math.min(
      length,
      Math.max(
        10,
        Math.floor((length * visible) / Math.max(1, visible + total)),
      ),
    );
    // The thumb stops at the track ends, and its position maps the FULL scroll range the
    // `setScroll` clamp allows (trial: thumb bottom == track bottom exactly at row 199).
    const pos = Math.max(
      0,
      Math.min(
        length - size,
        ((length - size) * (vertical ? renderer.scrollY : renderer.scrollX)) /
          Math.max(1, renderer.maxScroll(vertical)),
      ),
    );
    Object.assign(
      bar.handle.style,
      vertical
        ? { height: `${size}px`, top: `${pos}px` }
        : { width: `${size}px`, left: `${pos}px` },
    );
  }
}

export function visibleExtent(
  renderer: WorkbookRenderer,
  vertical: boolean,
): number {
  const s = renderer.sheet!;
  const axis = vertical ? s._rowLayout() : s._columnLayout();
  const extent =
    (vertical
      ? renderer.viewHeight - renderer.headerHeight
      : renderer.viewWidth - renderer.headerWidth) / renderer.zoom;
  const trailing = vertical
    ? s.frozenTrailingRowCount()
    : s.frozenTrailingColumnCount();
  return Math.max(
    0,
    extent -
      axis.prefixSum(vertical ? s.frozenRowCount() : s.frozenColumnCount()) -
      axis.sum(axis.count - trailing, trailing),
  );
}

export function scrollRange(
  renderer: WorkbookRenderer,
  vertical: boolean,
): number {
  const s = renderer.sheet!;
  const axis = vertical ? s._rowLayout() : s._columnLayout();
  const trailing = vertical
    ? s.frozenTrailingRowCount()
    : s.frozenTrailingColumnCount();
  return Math.max(
    0,
    renderer.scrollTotal(axis, vertical) -
      axis.prefixSum(vertical ? s.frozenRowCount() : s.frozenColumnCount()) -
      axis.sum(axis.count - trailing, trailing),
  );
}

export function maxScroll(
  renderer: WorkbookRenderer,
  vertical: boolean,
): number {
  const s = renderer.sheet!;
  const axis = vertical ? s._rowLayout() : s._columnLayout();
  const total = renderer.scrollRange(vertical);
  if (renderer.workbook.options.scrollbarMaxAlign)
    return Math.max(0, total - renderer.visibleExtent(vertical));
  return Math.max(
    0,
    total - axis.getSize(axis.indexAtOffset(Math.max(0, total - 1))),
  );
}

export function scrollTotal(
  renderer: WorkbookRenderer,
  axis: AxisLayout,
  vertical: boolean,
): number {
  let count: number;
  if (renderer.workbook.options.scrollbarShowMax) count = axis.count;
  else
    count = Math.min(
      axis.count,
      (renderer.used ??= renderer.sheet!._usedRange())[
        vertical ? 'row' : 'col'
      ] + 1,
    );
  return axis.prefixSum(count);
}
