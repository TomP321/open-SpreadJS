import type { WorkbookRenderer } from '../rendering.ts';

export function outlineButtonHit(renderer: WorkbookRenderer, x: number, y: number): { axis: 'row' | 'col'; index: number; level?: number } | null {
    const s = renderer.sheet;
    if (!s) return null;
    // TASK 158: the strip's clickable areas are the level buttons (`level` set → show that
    // outline level) and one expand/collapse button per group (`_groups()`, so nested groups
    // that share a summary row answer with the shallowest one, like the trial).
    const z = renderer.zoom || 1;
    if (renderer.rowGutter && x >= 2 * z) {
      for (let level = 0; level <= s.rowOutlines.getMaxLevel() + 1; level++) {
        const left = (2 + level * 17) * z, top = renderer.colGutter + z;
        if (x >= left && x < left + 17 * z && y >= top && y < top + 17 * z) return { axis: 'row', index: -1, level };
      }
    }
    if (renderer.colGutter && y >= 2 * z) {
      for (let level = 0; level <= s.columnOutlines.getMaxLevel() + 1; level++) {
        const left = renderer.rowGutter + 11 * z, top = (2 + level * 17) * z;
        if (x >= left && x < left + 17 * z && y >= top && y < top + 17 * z) return { axis: 'col', index: -1, level };
      }
    }
    for (const group of s.rowOutlines._groups()) {
      const summary = renderer.rows.find((slot) => slot.index === group.summary);
      if (!summary) continue;
      const top = summary.position + summary.size / 2 - 9 * z;
      if (x >= 2 * z && x < 20 * z && y >= top && y < top + 18 * z) return { axis: 'row', index: group.start };
    }
    for (const group of s.columnOutlines._groups()) {
      const summary = renderer.cols.find((slot) => slot.index === group.summary);
      if (!summary) continue;
      const left = summary.position + summary.size / 2 - 9 * z;
      if (y >= 2 * z && y < 20 * z && x >= left && x < left + 18 * z) return { axis: 'col', index: group.start };
    }
    return null;
}
