import { Range } from '../primitives.ts';

export function* rangeCells(range: Range): Generator<[number, number]> {
  for (let r = 0; r < range.rowCount; r++)
    for (let c = 0; c < range.colCount; c++)
      yield [range.row + r, range.col + c];
}
