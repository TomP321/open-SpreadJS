import { Range } from './primitives.ts';
import type { Cell } from './interaction-types.ts';
import { Events } from './events.ts';
import { adjustFormula } from './range.ts';
import { seriesValue } from './interaction-series.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionFillDragMethods = {
  fill(source: Range, end: Cell, copy = false): void {
    const s = this.view.sheet!;
    const target = source.union(new Range(end.row, end.col));
    if (source.equals(target)) return;
    const info = {
      sheet: s,
      sheetName: s.name(),
      fillRange: target,
      fillDirection: target.rowCount > source.rowCount ? 0 : 1,
      autoFillType: this.view.workbook.options.defaultDragFillType,
      cancel: false,
    };
    s._emit(Events.DragFillBlock, info);
    if (info.cancel) return;
    const vertical = target.rowCount > source.rowCount;
    const fillType = copy
      ? 0
      : Number(this.view.workbook.options.defaultDragFillType);
    const data = s.getArray(
      source.row,
      source.col,
      source.rowCount,
      source.colCount,
    );
    const repeat = (n: number, count: number) => ((n % count) + count) % count;
    this.undoableMutation('fill', [target], () => {
      for (let r = target.row; r < target.row + target.rowCount; r++)
        for (let c = target.col; c < target.col + target.colCount; c++) {
          if (source.contains(r, c)) continue;
          const sr = source.row + repeat(r - source.row, source.rowCount),
            sc = source.col + repeat(c - source.col, source.colCount);
          const formula = s.getFormula(sr, sc),
            oldValue = s.getValue(r, c);
          if (fillType !== 2) {
            switch (true) {
              case fillType === 4:
                s.setValue(r, c, null);
                break;
              case !!formula:
                s.setFormula(r, c, adjustFormula(formula, r - sr, c - sc));
                break;
              case fillType === 0:
                s.setValue(r, c, data[sr - source.row][sc - source.col]);
                break;
              case vertical:
                s.setValue(
                  r,
                  c,
                  seriesValue(
                    data.map((row) => row[sc - source.col]),
                    r - source.row,
                  ),
                );
                break;
              default:
                s.setValue(
                  r,
                  c,
                  seriesValue(data[sr - source.row], c - source.col),
                );
            }
          }
          if (fillType !== 3 && fillType !== 4)
            s.setStyle(r, c, s.getStyle(sr, sc));
          const next = s.getValue(r, c);
          if (!Object.is(oldValue, next))
            s._emit(Events.ValueChanged, {
              ...this.info({ row: r, col: c }),
              oldValue,
              newValue: next,
            });
        }
    });
    s._userSetSelection(
      target.row,
      target.col,
      target.rowCount,
      target.colCount,
    );
    s._emit(Events.DragFillBlockCompleted, info);
  },
} satisfies ThisType<InteractionState>;
