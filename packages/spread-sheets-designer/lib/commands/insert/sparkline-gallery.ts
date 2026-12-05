import { g } from './gallery-label.ts';

/** Sparklines gallery: groups with the trial labels, ids and formula functions. */
export const sparklineGroups: {
  title: string;
  items: { command: string; title: string; formula: string | null }[];
}[] = [
  {
    title: g('lineSparkline'),
    items: [
      {
        command: 'sparklinesLineSparkline',
        title: g('insertLineSparkline'),
        formula: 'LINESPARKLINE',
      },
      {
        command: 'sparklinesAreaSparkline',
        title: g('insertAreaSparkline'),
        formula: 'AREASPARKLINE',
      },
    ],
  },
  {
    title: g('barSparkline'),
    items: [
      {
        command: 'sparklinesColumnSparkline',
        title: g('insertColumnSparkline'),
        formula: 'COLUMNSPARKLINE',
      },
      {
        command: 'sparklinesWinLossSparkline',
        title: g('insertWinLossSparkline'),
        formula: 'WINLOSSSPARKLINE',
      },
      {
        command: 'sparklinesStackedSparkline',
        title: g('insertStackedSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesCascadeSparkline',
        title: g('insertCascadeSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesParetoSparkline',
        title: g('insertParetoSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesHBarSparkline',
        title: g('insertHbarSparkline'),
        formula: 'HBARSPARKLINE',
      },
      {
        command: 'sparklinesVBarSparkline',
        title: g('insertVbarSparkline'),
        formula: 'VBARSPARKLINE',
      },
      {
        command: 'sparklinesHistogramSparkline',
        title: g('insertHistogramSparkline'),
        formula: null,
      },
    ],
  },
  {
    title: g('pieSparkline'),
    items: [
      {
        command: 'sparklinesPieSparkline',
        title: g('insertPieSparkline'),
        formula: 'PIESPARKLINE',
      },
    ],
  },
  {
    title: g('scatterSparkline'),
    items: [
      {
        command: 'sparklinesScatterSparkline',
        title: g('insertScatterSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesSpreadsSparkline',
        title: g('insertSpreadSparkline'),
        formula: null,
      },
    ],
  },
  {
    title: g('calendarSparkline'),
    items: [
      {
        command: 'sparklinesMonthSparkline',
        title: g('insertMonthSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesYearSparkline',
        title: g('insertYearSparkline'),
        formula: null,
      },
    ],
  },
  {
    title: g('otherSparkline'),
    items: [
      {
        command: 'sparklinesBoxPlotSparkline',
        title: g('insertBoxPlotSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesBulletSparkline',
        title: g('insertBulletSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesVarianceSparkline',
        title: g('insertVarianceSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesRangeBlockSparkline',
        title: g('insertRangeBlockSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesGaugeKPISparkline',
        title: g('insertGaugeKPISparkline'),
        formula: null,
      },
      {
        command: 'sparklineImageSparkline',
        title: g('insertImageFunction'),
        formula: null,
      },
      {
        command: 'sparklinesLollipopVarianceSparkline',
        title: g('insertLollipopVarianceSparkline'),
        formula: null,
      },
      {
        command: 'sparklinesProgressSparkline',
        title: g('insertProgressSparkline'),
        formula: null,
      },
    ],
  },
];
