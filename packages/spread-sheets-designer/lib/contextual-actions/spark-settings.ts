import type { GC } from '@mescius/spread-sheets';
import type { Spark } from './spark-types.ts';

export const sparklineShowFlags: Record<string, string> = {
  showHighpoint: 'showHigh',
  showLowPoint: 'showLow',
  showNegativePoint: 'showNegative',
  showFirstPoint: 'showFirst',
  showLastPoint: 'showLast',
  showMarkers: 'showMarkers',
};

export const sparklineTypeCommands: Record<string, number> = {
  lineSparkline: 0,
  columnSparkline: 1,
  winLossSparkline: 2,
};

/** Applies a setting change and hands the setting back so the core repaints. */
export function updateSparkSetting(spark: Spark, patch: Record<string, string | number | boolean>): void {
  const setting = spark.setting() as GC.Spread.Sheets.Sparklines.SparklineSetting;
  setting.options = { ...(setting.options ?? {}), ...patch };
  spark.setting(setting);
}
/** Set by `sparklineColorMenu` (the ribbon popup) before the command runs. */
export const sparkColorPicks = new Map<string, string>();
