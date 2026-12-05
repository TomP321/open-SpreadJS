import type { Recorder } from './sparkline-ex-recorder-types.ts';
import { plotRecorders } from './sparkline-ex-record-plots.ts';
import { comparisonRecorders } from './sparkline-ex-record-comparisons.ts';
import { seriesRecorders } from './sparkline-ex-record-series.ts';
import { indicatorRecorders } from './sparkline-ex-record-indicators.ts';
import { calendarRecorders } from './sparkline-ex-record-calendar.ts';
import { distributionRecorders } from './sparkline-ex-record-distributions.ts';
import type { SlotAccess } from './sparkline-ex-slots.ts';
import type { EvalContext } from '../calc/evaluate.ts';
const RECORDERS: Record<string, Recorder> = {
  AREASPARKLINE: plotRecorders.AREASPARKLINE,
  BOXPLOTSPARKLINE: distributionRecorders.BOXPLOTSPARKLINE,
  BULLETSPARKLINE: comparisonRecorders.BULLETSPARKLINE,
  CASCADESPARKLINE: comparisonRecorders.CASCADESPARKLINE,
  COLUMNSPARKLINE: seriesRecorders.COLUMNSPARKLINE,
  LINESPARKLINE: seriesRecorders.LINESPARKLINE,
  WINLOSSSPARKLINE: seriesRecorders.WINLOSSSPARKLINE,
  GAUGEKPISPARKLINE: indicatorRecorders.GAUGEKPISPARKLINE,
  HBARSPARKLINE: plotRecorders.HBARSPARKLINE,
  VBARSPARKLINE: plotRecorders.VBARSPARKLINE,
  HISTOGRAMSPARKLINE: distributionRecorders.HISTOGRAMSPARKLINE,
  LOLLIPOPVARISPARKLINE: comparisonRecorders.LOLLIPOPVARISPARKLINE,
  MONTHSPARKLINE: calendarRecorders.MONTHSPARKLINE,
  YEARSPARKLINE: calendarRecorders.YEARSPARKLINE,
  PARETOSPARKLINE: comparisonRecorders.PARETOSPARKLINE,
  PIESPARKLINE: plotRecorders.PIESPARKLINE,
  PROGRESSSPARKLINE: indicatorRecorders.PROGRESSSPARKLINE,
  RANGEBLOCKSPARKLINE: indicatorRecorders.RANGEBLOCKSPARKLINE,
  SCATTERSPARKLINE: distributionRecorders.SCATTERSPARKLINE,
  SPREADSPARKLINE: distributionRecorders.SPREADSPARKLINE,
  STACKEDSPARKLINE: comparisonRecorders.STACKEDSPARKLINE,
  VARISPARKLINE: comparisonRecorders.VARISPARKLINE,
};
/** The trial's value record of one built-in sparkline function. */
export function recordFor(
  name: string,
  slots: SlotAccess,
  ctx: EvalContext | undefined,
): Record<string, unknown> {
  const recorder = RECORDERS[name];
  return recorder ? recorder(slots, ctx) : {};
}
