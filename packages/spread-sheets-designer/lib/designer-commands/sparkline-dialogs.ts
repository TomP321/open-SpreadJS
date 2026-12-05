import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeSparklineDialog(d: Designer, name: string): boolean {
  switch (name) {
    case 'sparklinesLineSparkline':
      d.showSparklineDialog('LINESPARKLINE');
      return true;
    case 'sparklinesAreaSparkline':
      d.showSparklineDialog('AREASPARKLINE');
      return true;
    case 'sparklinesColumnSparkline':
      d.showSparklineDialog('COLUMNSPARKLINE');
      return true;
    case 'sparklinesWinLossSparkline':
      d.showSparklineDialog('WINLOSSSPARKLINE');
      return true;
    case 'sparklinesHBarSparkline':
      d.showSparklineDialog('HBARSPARKLINE');
      return true;
    case 'sparklinesVBarSparkline':
      d.showSparklineDialog('VBARSPARKLINE');
      return true;
    case 'sparklinesPieSparkline':
      d.showSparklineDialog('PIESPARKLINE');
      return true;
    /* TASK 93 item 3: the extended formula sparklines. The trial opens the
     * generic Create Sparklines dialog for STACKED/CASCADE/PARETO/HISTOGRAM/
     * SCATTER/SPREADS/BOXPLOT and a dedicated per-argument dialog for
     * MONTH/YEAR/BULLET/GAUGE/PROGRESS/RANGEBLOCK/VARIANCE/LOLLIPOP/IMAGE
     * (all sizes/fields measured black-box); OK writes the formula and the
     * core draws it (features/sparkline-draw.ts). */
    case 'sparklinesStackedSparkline':
      d.showSparklineDialog('STACKEDSPARKLINE');
      return true;
    case 'sparklinesCascadeSparkline':
      d.showSparklineDialog('CASCADESPARKLINE');
      return true;
    case 'sparklinesParetoSparkline':
      d.showSparklineDialog('PARETOSPARKLINE');
      return true;
    case 'sparklinesHistogramSparkline':
      d.showSparklineDialog('HISTOGRAMSPARKLINE');
      return true;
    case 'sparklinesScatterSparkline':
      d.showSparklineDialog('SCATTERSPARKLINE');
      return true;
    case 'sparklinesSpreadsSparkline':
      d.showSparklineDialog('SPREADSPARKLINE');
      return true;
    case 'sparklinesMonthSparkline':
      d.showSparklineDialog('MONTHSPARKLINE');
      return true;
    case 'sparklinesYearSparkline':
      d.showSparklineDialog('YEARSPARKLINE');
      return true;
    case 'sparklinesBoxPlotSparkline':
      d.showSparklineDialog('BOXPLOTSPARKLINE');
      return true;
    case 'sparklinesBulletSparkline':
      d.showSparklineDialog('BULLETSPARKLINE');
      return true;
    case 'sparklinesVarianceSparkline':
      d.showSparklineDialog('VARISPARKLINE');
      return true;
    case 'sparklinesRangeBlockSparkline':
      d.showSparklineDialog('RANGEBLOCKSPARKLINE');
      return true;
    case 'sparklinesGaugeKPISparkline':
      d.showSparklineDialog('GAUGEKPISPARKLINE');
      return true;
    case 'sparklineImageSparkline':
      d.showSparklineDialog('IMAGE');
      return true;
    case 'sparklinesLollipopVarianceSparkline':
      d.showSparklineDialog('LOLLIPOPVARISPARKLINE');
      return true;
    case 'sparklinesProgressSparkline':
      d.showSparklineDialog('PROGRESSSPARKLINE');
      return true;
    default:
      return false;
  }
}
