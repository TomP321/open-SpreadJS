import type { Spec } from './spec.ts';
import { rc } from './resources.ts';

export function addSparklineSpecs(tabSpecs: Record<string, Spec>): void {
  for (const name of [
    'sparklinesLineSparkline',
    'sparklinesAreaSparkline',
    'sparklinesColumnSparkline',
    'sparklinesWinLossSparkline',
    'sparklinesStackedSparkline',
    'sparklinesCascadeSparkline',
    'sparklinesParetoSparkline',
    'sparklinesHBarSparkline',
    'sparklinesVBarSparkline',
    'sparklinesHistogramSparkline',
    'sparklinesPieSparkline',
    'sparklinesScatterSparkline',
    'sparklinesSpreadsSparkline',
    'sparklinesMonthSparkline',
    'sparklinesYearSparkline',
    'sparklinesBoxPlotSparkline',
    'sparklinesBulletSparkline',
    'sparklinesVarianceSparkline',
    'sparklinesRangeBlockSparkline',
    'sparklinesGaugeKPISparkline',
    'sparklineImageSparkline',
    'sparklinesLollipopVarianceSparkline',
    'sparklinesProgressSparkline',
  ]) {
    tabSpecs[name] = {
      text: rc(name),
      title: rc(name),
      iconClass: 'ribbon-button-sparklines',
    };
  }
}
