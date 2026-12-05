import type { InteractionState } from './interaction-state.ts';
import type { Worksheet } from './worksheet.ts';
import type { GridHit } from './interaction-types.ts';
import { TableSheet } from './tablesheet/index.ts';
export function hitTableOutline(
  this: InteractionState,
  s: Worksheet,
  hit: GridHit,
  x: number,
  y: number,
): boolean {
  if (s instanceof TableSheet && hit.row >= 0 && hit.col >= 0) {
    const outline = s._hierarchyOutline(hit.row, hit.col);
    const col = this.view.cols.find((item) => item.index === hit.col);
    const row = this.view.rows.find((item) => item.index === hit.row);
    const top = row ? row.position + (row.size - 16 * this.view.zoom) / 2 : -1;
    if (
      outline?.hasChildren &&
      col &&
      x >= col.position + outline.offset * this.view.zoom &&
      x < col.position + (outline.offset + 16) * this.view.zoom &&
      y >= top &&
      y < top + 16 * this.view.zoom
    ) {
      s._toggleHierarchyOutline(hit.row);
      return true;
    }
  }
  if (
    s instanceof TableSheet &&
    hit.col >= 0 &&
    (hit.row < 0 || s._groupRowHasOutline(hit.row, hit.col)) &&
    s._groupColumnHasOutline(hit.col)
  ) {
    const col = this.view.cols.find((item) => item.index === hit.col);
    const row = this.view.rows.find((item) => item.index === hit.row);
    let top = -1;
    if (hit.row < 0) top = (this.view.headerHeight - 16 * this.view.zoom) / 2;
    else if (row) top = row.position + (row.size - 16 * this.view.zoom) / 2;
    if (
      col &&
      x >= col.position + 6 * this.view.zoom &&
      x < col.position + 22 * this.view.zoom &&
      y >= top &&
      y < top + 16 * this.view.zoom
    ) {
      s._toggleGroupOutline(hit.row, hit.col);
      return true;
    }
  }
  if (s instanceof TableSheet && hit.row >= 0 && hit.col < 0) {
    const index = Math.floor((x / this.view.zoom - 2) / 18);
    const row = this.view.rows.find((item) => item.index === hit.row);
    const top = row ? row.position + (row.size - 16 * this.view.zoom) / 2 : -1;
    const level = Math.floor((x / this.view.zoom - 14) / 32);
    if (
      level >= 0 &&
      x >= (14 + level * 32) * this.view.zoom &&
      x < (30 + level * 32) * this.view.zoom &&
      y >= top &&
      y < top + 16 * this.view.zoom &&
      s._groupHeaderOutlineLevels(hit.row).includes(level)
    ) {
      s._toggleGroupHeaderOutline(hit.row, level);
      return true;
    }
    if (index >= 0 && s._executeRowAction(hit.row, index)) return true;
  }
  return false;
}
