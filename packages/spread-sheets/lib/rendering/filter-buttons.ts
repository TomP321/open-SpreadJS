import { drawFilterGlyph, type FilterGlyphState } from '../features/glyphs.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawFilterButtons(renderer: WorkbookRenderer, ctx: CanvasRenderingContext2D): void {
    const sheet = renderer.sheet!;
    const draw = (x: number, y: number, width: number, height: number, state: FilterGlyphState) => {
      const w = Math.min(18, width - 4), h = Math.min(17, Math.max(6, height - 3));
      if (w < 6 || h < 6) return;
      const bx = Math.round(x + width - w - 2), by = Math.round(y + height - 2 - h);
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, by, w, h);
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);
      drawFilterGlyph(ctx, bx + w / 2, by + h / 2, state);
      ctx.restore();
    };
    for (const table of sheet.tables.all()) {
      if (!table.showHeader()) continue;
      const header = table.headerIndex();
      const range = table.range();
      if (header < 0) continue;
      const rowSlot = renderer.rows.find((slot) => slot.index === header);
      if (!rowSlot) continue;
      for (const col of renderer.cols) {
        const index = col.index - range.col;
        if (index < 0 || index >= range.colCount) continue;
        if (table.filterButtonVisible(index) === false) continue;
        const tableFilter = table.rowFilter();
        draw(col.position, rowSlot.position, col.size, rowSlot.size, {
          filtered: tableFilter.isFiltered(index),
          sort: tableFilter.getSortState(col.index),
        });
      }
    }
    const filter = sheet.rowFilter();
    if (filter && filter.range) {
      const range = filter.range;
      /* TASK 155 item 6 (probe `.probe/t155/shots/probeB-before-official.png` /
       * `probeB-menu-official.png`, Designer-compare `?side=official`): a HideRowFilter created by
       * the API whose range starts at row r > 0 paints its buttons in SHEET row r-1, exactly like a
       * table header row — the trial's row-3 filter puts the glyph in row 2 ("Two"). Only a filter
       * that starts at row 0 keeps the buttons in the column header band. */
      const headerRow = range.row === 0;
      const rowSlot = headerRow ? undefined : renderer.rows.find((slot) => slot.index === range.row - 1);
      if (!headerRow && !rowSlot) return;
      for (const col of renderer.cols) {
        const index = col.index - range.col;
        if (index < 0 || index >= range.colCount) continue;
        if (filter.filterButtonVisible(col.index) === false) continue;
        if (headerRow) {
          if (renderer.headerHeight <= 0) continue;
          draw(col.position, 0, col.size, renderer.headerHeight, {
            filtered: filter.isFiltered(index),
            sort: filter.getSortState(col.index),
          });
        } else {
          draw(col.position, rowSlot!.position, col.size, rowSlot!.size, {
            filtered: filter.isFiltered(index),
            sort: filter.getSortState(col.index),
          });
        }
      }
    }
}
