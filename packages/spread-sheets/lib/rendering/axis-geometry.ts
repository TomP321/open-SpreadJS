import type { AxisLayout } from '../structures.ts';
import type { AxisSlot } from './geometry-types.ts';

/** Layout visits visible items only, including independently clipped frozen panes. */
export function axisSlots(
  axis: AxisLayout,
  origin: number,
  extent: number,
  offset: number,
  zoom: number,
  leading: number,
  trailing: number,
): AxisSlot[] {
  const slots: AxisSlot[] = [];
  leading = Math.min(leading, axis.count);
  trailing = Math.min(trailing, axis.count - leading);
  const leadEnd = Math.min(extent, origin + axis.prefixSum(leading) * zoom);
  const trailStart = Math.max(
    leadEnd,
    extent - axis.sum(axis.count - trailing, trailing) * zoom,
  );
  const append = (
    start: number,
    end: number,
    position: number,
    min: number,
    max: number,
  ) => {
    for (let i = start; i < end && position < max; i++) {
      const size = axis.getSize(i) * zoom;
      if (size > 0 && position + size > min)
        slots.push({ index: i, position, size, min, max });
      position += size;
      if (!size) i = Math.max(i, axis.indexAtOffset(axis.prefixSum(i)) - 1);
    }
  };
  append(0, leading, origin, origin, leadEnd);
  const start = Math.max(
    leading,
    axis.indexAtOffset(axis.prefixSum(leading) + offset),
  );
  append(
    start,
    axis.count - trailing,
    leadEnd + (axis.prefixSum(start) - axis.prefixSum(leading) - offset) * zoom,
    leadEnd,
    trailStart,
  );
  append(axis.count - trailing, axis.count, trailStart, trailStart, extent);
  return slots;
}
/**
 * TASK 158: single-index placement mirroring `axisSlots` exactly (same band
 * maths and extent clipping) but computed on demand, so public geometry like
 * `getCellRect` answers with the CURRENT sheet zoom/scroll/frozen state instead
 * of the last painted slot cache. `null` when the index is not laid out in any
 * visible band (scrolled past or outside the viewport) — matching the trial,
 * which answers with an all-undefined rectangle for such cells.
 */
export function axisPlacement(
  axis: AxisLayout,
  origin: number,
  extent: number,
  offset: number,
  zoom: number,
  leading: number,
  trailing: number,
  index: number,
): { position: number; size: number } | null {
  leading = Math.min(leading, axis.count);
  trailing = Math.min(trailing, axis.count - leading);
  const leadEnd = origin + axis.prefixSum(leading) * zoom;
  const trailStart = Math.max(
    leadEnd,
    extent - axis.sum(axis.count - trailing, trailing) * zoom,
  );
  let position: number;
  if (index < leading) position = origin + axis.prefixSum(index) * zoom;
  else if (index >= axis.count - trailing)
    position =
      trailStart +
      (axis.prefixSum(index) - axis.prefixSum(axis.count - trailing)) * zoom;
  else
    position =
      leadEnd +
      (axis.prefixSum(index) - axis.prefixSum(leading) - offset) * zoom;
  const size = axis.getSize(index) * zoom;
  if (position >= extent) return null;
  if (
    index >= leading &&
    index < axis.count - trailing &&
    position + size <= leadEnd
  )
    return null;
  return { position, size };
}
