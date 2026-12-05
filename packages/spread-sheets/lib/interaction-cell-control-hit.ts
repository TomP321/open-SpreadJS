import type { RowFilterBase } from './features/filters.ts';
import { handleCellTypeHit } from './interaction-handle-cell-type-hit.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionCellControlHitMethods = {
  itemIndexAt(
    rect: { x: number; width: number },
    x: number,
    count: number,
  ): number {
    if (count <= 0) return 0;
    return Math.max(
      0,
      Math.min(
        count - 1,
        Math.floor(((x - rect.x) / Math.max(1, rect.width)) * count),
      ),
    );
  },
  handleM4Hit(
    hit: { row: number; col: number },
    x: number,
    y: number,
  ): boolean {
    const view = this.view,
      s = view.sheet!;
    const outline = view.outlineButtonHit(x, y);
    if (outline) {
      const model = outline.axis === 'row' ? s.rowOutlines : s.columnOutlines;
      // TASK 158 (trial strip clicks): a LEVEL button shows that outline level (deeper groups
      // collapse, shallower ones expand); a GROUP button toggles its own group.
      if (outline.level !== undefined) model._showLevel(outline.level);
      else model.setCollapsed(outline.index, !model.isCollapsed(outline.index));
      view.schedule();
      return true;
    }
    const filterHit = view.filterButtonHit(x, y);
    if (filterHit) {
      // The renderer exposes the table hit as unknown; the table branch supplies its filter.
      const filter =
        filterHit.kind === 'table'
          ? (
              filterHit.table as {
                rowFilter(): {
                  sortColumn(c: number, asc: boolean): void;
                  unfilter(c?: number): void;
                  range: { row: number; col: number } | null;
                };
              }
            ).rowFilter()
          : s.rowFilter();
      const filterRange = filter?.range;
      if (filter && filterRange) {
        const relative = filterHit.col - filterRange.col;
        // A table hit carries the table header lookup, absent on sheet hits.
        const header =
          filterHit.kind === 'table'
            ? (filterHit.table as { headerIndex(): number }).headerIndex()
            : -1;
        /* TASK 155 item 6 (probe `.probe/t155/shots/probeB-menu-official.png`, trial
         * `Clear Filter From "Two"`): a sheet filter that starts at row r > 0 hangs its menu under
         * the BUTTON row r-1 and titles it with that row's text; the column letter is only the
         * title of a filter that starts at row 0 (its buttons are in the column header). */
        const buttonRow = Math.max(0, filterRange.row - 1);
        let cell;
        if (filterHit.kind === 'table')
          cell = view.cellRect(header, filterHit.col);
        else if (filterRange.row > 0)
          cell = view.cellRect(buttonRow, filterHit.col);
        else
          cell = {
            x: view.cellRect(0, filterHit.col).x,
            y: 0,
            width: 0,
            height: view.headerHeight,
          };
        let title;
        if (filterHit.kind === 'table')
          title = s.getText(header, filterHit.col);
        else if (filterRange.row > 0)
          title = s.getText(buttonRow, filterHit.col);
        else title = String.fromCharCode(65 + filterHit.col);
        // The table filter implements RowFilterBase at runtime, beyond the structural hit type.
        this.openFilter(
          filter as RowFilterBase,
          relative,
          cell.x,
          cell.y + cell.height,
          title,
        );
      }
      return true;
    }
    return handleCellTypeHit.call(this, view, s, hit, x);
  },
} satisfies ThisType<InteractionState>;
