import type { LayoutCell } from './layout.ts';
import type { PivotFieldModel } from './engine.ts';
export function layoutShowAs(
  cells: LayoutCell[],
  valueFields: PivotFieldModel[],
): void {
  // TASK 116 (measured on the trial, round 3): "Show value as" writes the RAW ratio into the
  // cells (East 80 of 435 -> 0.18390804597701) and changes nothing else — no number format.
  // `PivotShowDataAs` semantics per the trial's grid:
  //   1 percentOfTotal -> value / that measure's grand total (Grand Total cell -> 1)
  //   2 percentOfRow   -> value / that measure's total for the SAME ROW (so a single-item row
  //                       and every subtotal/Grand Total cell show 1)
  //   3 percentOfCol   -> value / that measure's total for the SAME COLUMN
  // The remaining dialog modes (Difference From / Running Total / Rank / parent variants)
  // stay on the raw value for now — documented in docs/STATUS.md (TASK 116).
  const asMode = (model: PivotFieldModel): number =>
    model.showDataAsInfo?.showDataAs ?? 0;
  if (valueFields.some((model) => asMode(model) >= 1 && asMode(model) <= 3)) {
    const valueCells = cells.filter(
      (cell) =>
        (cell.kind === 'value' ||
          cell.kind === 'subtotalValue' ||
          cell.kind === 'grandValue') &&
        cell.node?.valueInfo,
    );
    const modelFor = (cell: LayoutCell): PivotFieldModel | undefined => {
      const info = cell.node?.valueInfo;
      return valueFields.find(
        (model) =>
          model.displayName === info?.sourceName ||
          model.sourceName === info?.sourceName,
      );
    };
    const rawValue = new Map<LayoutCell, number>();
    for (const cell of valueCells)
      if (typeof cell.value === 'number') rawValue.set(cell, cell.value);
    const sumLeaves = (pred: (cell: LayoutCell) => boolean): number => {
      let total = 0;
      for (const cell of valueCells)
        if (cell.kind === 'value' && pred(cell)) {
          const raw = rawValue.get(cell);
          if (raw !== undefined) total += raw;
        }
      return total;
    };
    for (const cell of valueCells) {
      const model = modelFor(cell);
      const raw = rawValue.get(cell);
      if (!model || raw === undefined) continue;
      const mode = asMode(model);
      if (mode < 1 || mode > 3) continue;
      let base: number;
      switch (mode) {
        case 1:
          base = sumLeaves((other) => modelFor(other) === model);
          break;
        case 2:
          base =
            cell.kind === 'value'
              ? sumLeaves(
                  (other) =>
                    modelFor(other) === model && other.row === cell.row,
                )
              : raw;
          break;
        default:
          base = sumLeaves(
            (other) => modelFor(other) === model && other.col === cell.col,
          );
      }
      if (!base) continue;
      cell.value = raw / base;
    }
  }
}
