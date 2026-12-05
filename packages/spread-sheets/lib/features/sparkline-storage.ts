import type { Worksheet } from '../worksheet.ts';
import { Sparkline, SparklineGroup } from './sparkline-model.ts';
import type { Range } from '../primitives.ts';
import { SparklineSetting } from './sparkline-setting.ts';
/* ---- Worksheet-scoped sparkline storage (moved out of `worksheet.ts`
   unchanged; `this` renamed to the `sheet` parameter). ---- */

export function getSparkline(
  sheet: Worksheet,
  row: number,
  col: number,
): Sparkline | null {
  return sheet.sparklineCells.get(`${row}:${col}`) ?? null;
}
export function setSparkline(
  sheet: Worksheet,
  row: number,
  col: number,
  dataRange: Range | string,
  orientation: number,
  type: number,
  setting = new SparklineSetting(),
  dateRange?: Range | string,
  dateOrientation?: number,
): Sparkline {
  sheet.removeSparkline(row, col);
  const spark = new Sparkline(row, col, undefined, orientation, type, setting);
  spark._reference(dataRange);
  spark._sheet = sheet;
  if (dateRange && typeof dateRange !== 'string') spark.dateAxisData(dateRange);
  if (dateOrientation !== undefined) spark.dateAxisOrientation(dateOrientation);
  sheet.sparklineCells.set(`${row}:${col}`, spark);
  sheet.batch.invalidate();
  return spark;
}
export function removeSparkline(
  sheet: Worksheet,
  row: number,
  col: number,
): void {
  const spark = getSparkline(sheet, row, col);
  // No-argument group() returns the group rather than the fluent receiver.
  if (spark) (spark.group() as SparklineGroup).remove(spark);
  sheet.sparklineCells.delete(`${row}:${col}`);
  sheet.batch.invalidate();
}
export function groupSparkline(
  sheet: Worksheet,
  sparklines: Sparkline[],
): SparklineGroup {
  const first = sparklines[0];
  if (!first) throw new Error('No sparklines to group');
  // No-argument getters return the type and setting; public fluent signatures also include the receiver.
  const group = new SparklineGroup(
    first.sparklineType() as number,
    (first.setting() as SparklineSetting).clone(),
  );
  sparklines.forEach((sparkline) => group.add(sparkline));
  sheet.batch.invalidate();
  return group;
}
export function ungroupSparkline(
  sheet: Worksheet,
  group: SparklineGroup,
): void {
  for (const spark of [...group._members]) {
    const single = new SparklineGroup(
      group.sparklineType,
      group.setting.clone(),
    );
    single.add(spark);
  }
  sheet.batch.invalidate();
}
