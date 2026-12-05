import { Range } from './primitives.ts';
import { isMacPlatform } from './interaction-platform.ts';
import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionSelectToMethods = {
  selectTo(
    row: number,
    col: number,
    extend: boolean,
    multi = false,
    via: 'key' | 'click' | 'page' = 'key',
    silent = false,
  ): void {
    const s = this.view.sheet!;
    if (
      extend &&
      !this.drag &&
      !s
        .getSelections()
        .some((range) => range.contains(this.anchor.row, this.anchor.col))
    )
      this.anchor = {
        row: s.getActiveRowIndex(),
        col: s.getActiveColumnIndex(),
      };
    if (!extend) {
      this.anchor = { row, col };
      if (multi && s.selectionPolicy() === 2) {
        const ranges = s.getSelections();
        const existing = ranges.findIndex((range) => range.contains(row, col));
        const deselected =
          existing >= 0 &&
          this.view.workbook.options.allowUserDeselect &&
          ranges.length > 1
            ? ranges.splice(existing, 1)[0]
            : undefined;
        if (!deselected) ranges.push(new Range(row, col, 1, 1));
        if (isMacPlatform()) {
          /* TASK 143 (Mac mouse battery `m-cmdclick-add-p2`/`m-cmdclick-deselect`, measured on the
           * official Mac build): Cmd+click ADDS an independent range and announces the click trio
           * `LeaveCell → ActiveCellChanged → EnterCell` BEFORE the `SelectionChanging/Changed` pair;
           * deselecting a picked range moves the active cell to the last remaining range and
           * announces only `ActiveCellChanged` + `SelectionChanged` (no `Changing`). */
          const oldActive = {
            row: s.getActiveRowIndex(),
            col: s.getActiveColumnIndex(),
          };
          if (deselected) {
            let ar = oldActive.row,
              ac = oldActive.col;
            if (
              deselected.row <= ar &&
              ar < deselected.row + deselected.rowCount &&
              deselected.col <= ac &&
              ac < deselected.col + deselected.colCount
            ) {
              const last = ranges.at(-1)!;
              ar = Math.max(0, last.row);
              ac = Math.max(0, last.col);
            }
            const oldSelections = s.getSelections();
            s._setUserSelections(ranges, ar, ac, { silent: true });
            if (ar !== oldActive.row || ac !== oldActive.col)
              s._emit(Events.ActiveCellChanged, { sheet: s, row: ar, col: ac });
            s._emit(Events.SelectionChanged, {
              sheet: s,
              sheetName: s.name(),
              oldSelections,
              newSelections: s.getSelections(),
              byUser: true,
            });
          } else {
            if (row !== oldActive.row || col !== oldActive.col)
              s._userMoveActiveCell(row, col);
            s._setUserSelections(ranges, row, col, { silent });
          }
        } else s._setUserSelections(ranges, row, col, { silent });
      } else s._userSetActiveCell(row, col, via);
    } else {
      const range = new Range(
        Math.min(this.anchor.row, row),
        Math.min(this.anchor.col, col),
        Math.abs(row - this.anchor.row) + 1,
        Math.abs(col - this.anchor.col) + 1,
      );
      // TASK 103 (official: ctrl-picked multi-selections survive a Shift+click — only the last
      // range (the anchor's) is replaced by the extended one).
      const selections = s.getSelections();
      const others = selections.length > 1 ? selections.slice(0, -1) : [];
      s._setUserSelections(
        [...others, range],
        this.anchor.row,
        this.anchor.col,
        { silent },
      );
    }
    this.applySelectionUnit();
  },
  applySelectionUnit(): void {
    const s = this.view.sheet!,
      unit = s.selectionUnit();
    if (unit === 1 || unit === 2)
      s._setUserSelections(
        s.getSelections().map((range) => {
          if (unit === 1)
            return new Range(
              range.row,
              -1,
              range.rowCount < 0 ? s.getRowCount() : range.rowCount,
              s.getColumnCount(),
            );
          return new Range(
            -1,
            range.col,
            s.getRowCount(),
            range.colCount < 0 ? s.getColumnCount() : range.colCount,
          );
        }),
        s.getActiveRowIndex(),
        s.getActiveColumnIndex(),
      );
  },
} satisfies ThisType<InteractionState>;
