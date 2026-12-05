import { axisSlots, type AxisSlot } from '../rendering-geometry.ts';
import type { AxisLayout } from '../structures.ts';

/** The viewport bands a point can fall into: -1 header strip, 0 frozen, 1 scrollable, 2 trailing frozen. */
function bandIndex(
  point: number,
  origin: number,
  extent: number,
  leadingEnd: number,
  trailingStart: number,
): number | null {
  if (point <= 0 || point >= extent) return null;
  if (point < origin) return -1;
  if (point === origin || point === leadingEnd || point === trailingStart)
    return null;
  if (point > origin && point < leadingEnd) return 0;
  if (point > leadingEnd && point < trailingStart) return 1;
  if (point > trailingStart) return 2;
  return null;
}

function slotIndex(slots: AxisSlot[], point: number): number | undefined {
  return slots.find(
    (slot) =>
      point >= Math.max(slot.min, slot.position) &&
      point < Math.min(slot.max, slot.position + slot.size),
  )?.index;
}

/** Bands and indices of one axis for a viewport-relative coordinate. */
export function hitAxis(
  axis: AxisLayout,
  point: number,
  origin: number,
  extent: number,
  offset: number,
  zoom: number,
  leading: number,
  trailing: number,
  viewportBands: boolean,
): { index: number | null; band: number | null } {
  const clampedLeading = Math.min(leading, axis.count),
    clampedTrailing = Math.min(
      trailing,
      Math.max(0, axis.count - clampedLeading),
    );
  const leadingEnd = Math.min(
      extent,
      origin + axis.prefixSum(clampedLeading) * zoom,
    ),
    trailingStart = Math.max(
      leadingEnd,
      extent - axis.sum(axis.count - clampedTrailing, clampedTrailing) * zoom,
    );
  const band = bandIndex(point, origin, extent, leadingEnd, trailingStart);
  if (band === null) return { index: null, band: null };
  if (band === -1) return { index: 0, band };
  // A sheet the workbook does not display has no viewport bands (trial-verified).
  if (!viewportBands) return { index: null, band: null };
  return {
    index:
      slotIndex(
        axisSlots(
          axis,
          origin,
          extent,
          offset,
          zoom,
          clampedLeading,
          clampedTrailing,
        ),
        point,
      ) ?? null,
    band,
  };
}
