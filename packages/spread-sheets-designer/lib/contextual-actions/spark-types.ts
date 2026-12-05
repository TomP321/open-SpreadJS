import type { GC } from '@mescius/spread-sheets';

/** Sparkline object as our core implements it (the contract lacks the option bag). */
interface SparkView {
  setting(): GC.Spread.Sheets.Sparklines.SparklineSetting;
  setting(value: GC.Spread.Sheets.Sparklines.SparklineSetting): unknown;
  group(): SparkGroup;
  options?: Record<string, string | number | boolean>;
}
export type Spark = SparkView & GC.Spread.Sheets.Sparklines.Sparkline;
export type SparkGroup = GC.Spread.Sheets.Sparklines.SparklineGroup & {
  _members?: Spark[];
};
