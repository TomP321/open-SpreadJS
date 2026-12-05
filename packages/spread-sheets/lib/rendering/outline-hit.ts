import type { WorkbookRenderer } from '../rendering.ts';

/** `hitTest().outlineHitInfo` (`IHitTestOutlineHitInfo`) as the trial reports it. */
export interface OutlineHit {
  what: 'empty' | 'rgh' | 'cgh' | 'rg' | 'cg';
  /** The trial sends `info: null` for the strip background (`what: 'empty'`). */
  info?: {
    index?: number;
    isExpanded?: boolean;
    level?: number;
    lineDirection?: number;
    paintLine?: boolean;
  } | null;
}

/**
 * TASK 158 (`outlineHitInfo` trial parity, `.probe/t158/v5-strip3.json`): the trial's
 * `Worksheet.hitTest(x, y)` answers with an `outlineHitInfo` for EVERY point of the
 * outline strip — the L-shaped band left of the row headers (`x < rowGutter`) plus the
 * band above the column headers (`y < colGutter`). `what` names what sits under the
 * point: `rgh`/`cgh` the level buttons (`info.index` = the level), `rg`/`cg` a group's
 * expand/collapse button (`info.index` = the summary row/column, plus `level`,
 * `isExpanded`, `paintLine: true` and `lineDirection: 1` — the trial reports `forward`
 * for both axes), and `empty` for the strip itself. The boxes follow `drawOutlines`
 * one-for-one, so what is painted is what is hit.
 */
/**
 * TASK 158: the strip's level buttons and group buttons for the trial's
 * `hitTest().outlineHitInfo` contract (`{what, info}`), painted and hit-tested off the
 * same geometry as `drawOutlines`.
 */
export function outlineHit(
  renderer: WorkbookRenderer,
  x: number,
  y: number,
): OutlineHit | null {
  const s = renderer.sheet;
  if (!s || (!renderer.rowGutter && !renderer.colGutter)) return null;
  if (!(x >= 0 && y >= 0)) return null;
  const inStrip = x < renderer.rowGutter || y < renderer.colGutter;
  if (!inStrip) return null;
  const z = renderer.zoom || 1;
  const rowMax = s.rowOutlines.getMaxLevel();
  const colMax = s.columnOutlines.getMaxLevel();
  const info = (
    group: { start: number; end: number; level: number; summary: number },
    model: { _collapsedAt(index: number): boolean },
  ) => ({
    isExpanded: !model._collapsedAt(group.start),
    level: group.level,
    paintLine: true,
    index: group.summary,
    lineDirection: 1,
  });
  // Level buttons first (they sit in the corner where both bands overlap).
  if (renderer.rowGutter && x >= 2) {
    for (let level = 0; level <= rowMax + 1; level++) {
      const left = 2 + level * 17,
        top = renderer.colGutter + 1;
      if (x >= left && x < left + 17 && y >= top && y < top + 17)
        return { what: 'rgh', info: { index: level } };
    }
  }
  if (renderer.colGutter && y >= 2) {
    for (let level = 0; level <= colMax + 1; level++) {
      const left = renderer.rowGutter + 11,
        top = 2 + level * 17;
      if (x >= left && x < left + 17 && y >= top && y < top + 17)
        return { what: 'cgh', info: { index: level } };
    }
  }
  // The trial's group-button zone is the painted 18 px box inset by 2 (probe boxes `[4,142,18,156]`).
  const size = 16 * z;
  for (const group of s.rowOutlines._groups()) {
    const summary = renderer.rows.find((slot) => slot.index === group.summary);
    if (!summary) continue;
    const top = summary.position + summary.size / 2 - 9 * z + 2;
    const left = 2 * z + 2;
    if (x >= left && x < left + size && y >= top && y < top + size) {
      return { what: 'rg', info: info(group, s.rowOutlines) };
    }
  }
  for (const group of s.columnOutlines._groups()) {
    const summary = renderer.cols.find((slot) => slot.index === group.summary);
    if (!summary) continue;
    const left = summary.position + summary.size / 2 - 9 * z + 2;
    const top = 2 * z + 2;
    if (y >= top && y < top + size && x >= left && x < left + size) {
      return { what: 'cg', info: info(group, s.columnOutlines) };
    }
  }
  return { what: 'empty', info: null };
}
