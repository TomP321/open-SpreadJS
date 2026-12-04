import type { GC } from '@mescius/spread-sheets';

/** Sparkline object as our core implements it (the contract lacks the option bag). */
export type Spark = GC.Spread.Sheets.Sparklines.Sparkline & {
  setting(value?: GC.Spread.Sheets.Sparklines.SparklineSetting): unknown;
  options?: Record<string, string | number | boolean>;
};
export type SparkGroup = GC.Spread.Sheets.Sparklines.SparklineGroup & { _members?: Spark[] };
