import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import { _setValidatorRecord } from '../sheet-styles.ts';

/**
 * TASK 136 (battery keys copyTo-cf-dv, ui-cross-sheet-paste, `.probe/t136/batt4-official.json`
 * `moveToDv`/`subBlockCopy`/`twoValidators`/`styleOnlyCopy`): data validation travels with the
 * STYLE bit. A validator-range portion inside the source block is added to the SAME validator
 * record shifted (copy) or cut out and re-added shifted (move); a shifted copy already covered by
 * the record's own ranges is skipped.
 */
export function transferValidations(
  source: Worksheet,
  target: Worksheet,
  from: Range,
  deltaR: number,
  deltaC: number,
  move: boolean,
): void {
  interface ValidatorHit {
    validator: Worksheet['validationRecords'][number]['validator'];
    portions: Range[];
    shifted: Range[];
  }
  const hits: ValidatorHit[] = [];
  for (const record of source.validationRecords) {
    let hit: ValidatorHit | undefined;
    for (const range of record.ranges) {
      const r1 = Math.max(range.row, from.row),
        c1 = Math.max(range.col, from.col);
      const r2 = Math.min(range.row + range.rowCount, from.row + from.rowCount),
        c2 = Math.min(range.col + range.colCount, from.col + from.colCount);
      if (r1 >= r2 || c1 >= c2) continue;
      const portion = new Range(r1, c1, r2 - r1, c2 - c1);
      const shifted = new Range(
        portion.row + deltaR,
        portion.col + deltaC,
        portion.rowCount,
        portion.colCount,
      );
      if (
        !move &&
        source === target &&
        record.ranges.some((existing) =>
          existing.contains(
            shifted.row,
            shifted.col,
            shifted.rowCount,
            shifted.colCount,
          ),
        )
      )
        continue;
      hit = hit ?? { validator: record.validator, portions: [], shifted: [] };
      hit.portions.push(portion);
      hit.shifted.push(shifted);
    }
    if (hit) hits.push(hit);
  }
  if (!hits.length) return;
  if (move)
    for (const hit of hits)
      for (const portion of hit.portions)
        _setValidatorRecord(source, portion, null);
  for (const hit of hits)
    for (const shifted of hit.shifted)
      _setValidatorRecord(target, shifted, hit.validator);
}
