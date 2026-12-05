import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import type { CellData } from '../sheet-common.ts';

export function moveSortedCells(
  sheet: Worksheet,
  range: Range,
  byRows: boolean,
  order: number[],
  count: number,
  inv: Int32Array,
  changedCells: { row: number; col: number }[],
  areaData: ReturnType<Worksheet['areas']['get']>,
  cellAt: (r: number, c: number) => CellData | undefined,
): void {
  const movingColumns = !byRows;
  const fixedCount = movingColumns ? range.rowCount : range.colCount;
  for (let fixed = 0; fixed < fixedCount; fixed++) {
    const at = (position: number): [number, number] =>
      movingColumns
        ? [range.row + fixed, range.col + position]
        : [range.row + position, range.col + fixed];
    const visited = new Uint8Array(count);
    for (let start = 0; start < count; start++) {
      if (visited[start] || order[start] === start) {
        visited[start] = 1;
        continue;
      }
      let carry = cellAt(at(start)[0], at(start)[1]);
      const firstOld = carry;
      let carrySource = start;
      let target = inv[start]!;
      const record = (
        position: number,
        oldCell: CellData | undefined,
        newCell: CellData | undefined,
      ): void => {
        if (oldCell === newCell) return;
        const [r, c] = at(position);
        const oldValue = oldCell?.value;
        const newValue = newCell?.value;
        const oldFormula = oldCell?.formula;
        const newFormula = newCell?.formula;
        if (!Object.is(oldValue, newValue) || oldFormula !== newFormula)
          sheet.markDirty(r, c, oldValue, newValue);
        changedCells.push({ row: r, col: c });
        if (newFormula)
          sheet.queueCalc({
            kind: 'formula',
            row: r,
            col: c,
            formula: newFormula,
          });
        else
          sheet.queueCalc({ kind: 'value', row: r, col: c, value: newValue });
      };
      while (target !== start) {
        visited[target] = 1;
        const [tr, tc] = at(target);
        const occupant = cellAt(tr, tc);
        if (carry?.formula) {
          const delta = target - carrySource;
          carry = {
            ...carry,
            formula: sheet._translateFormula(
              carry.formula,
              movingColumns ? 0 : delta,
              movingColumns ? delta : 0,
            ),
          };
        }
        areaData?.cells.set(tr, tc, carry);
        record(target, occupant, carry);
        carry = occupant;
        carrySource = target;
        target = inv[target]!;
      }
      if (carry?.formula) {
        const delta = start - carrySource;
        carry = {
          ...carry,
          formula: sheet._translateFormula(
            carry.formula,
            movingColumns ? 0 : delta,
            movingColumns ? delta : 0,
          ),
        };
      }
      {
        const [sr, sc] = at(start);
        areaData?.cells.set(sr, sc, carry);
        record(start, firstOld, carry);
      }
      visited[start] = 1;
    }
  }
}
