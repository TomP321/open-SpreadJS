import type {
  IDataChartConfig,
  IPlotConfigOption,
  IPlotEncodingsOption,
  HAlign,
} from './types.ts';
import { resolveType } from './chart-config-type.ts';

/** Default plot palette observed from the trial (bare `add`, every type). */
export const DEFAULT_PALETTE = [
  '#91cd77',
  '#5ca4e5',
  '#f6ca47',
  '#7783c4',
  '#f39e36',
  '#73C1DF',
];

export const SHAPE_TYPE = 9;
// JSON round-trip clones the caller’s configuration shape; the parser does not retain its generic type.
export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const DEFAULT_PLOT_CONFIG: IPlotConfigOption = {
  palette: [...DEFAULT_PALETTE],
  tooltip: [
    {
      style: {
        fill: { type: 'CssColor', color: '#ffffff' },
        stroke: { type: 'CssColor', color: '#E0E0E0' },
        strokeWidth: 1,
      },
      textStyle: { color: '#555', fontSize: 12 },
    },
  ],
  updateAnimation: { duration: 600 },
  hoverAnimation: { duration: 100, scale: 1.05 },
};

/** Extra per-type defaults the trial stamps at construction (pie labels, ...). */
function perTypePlotConfig(type: string): Record<string, unknown> {
  if (type === 'Pie' || type === 'Donut')
    return {
      text: [
        {
          percentageVisible: true,
          template: '{PercentageCategory.value:0.00%}',
        },
      ],
    };
  if (type === 'Rose')
    return { text: [{ valueVisible: true, template: '{valueField.value}' }] };
  return {};
}

/** The default config the trial stamps on `add()` before any setChartConfig. */
export function defaultChartConfig(type?: unknown): IDataChartConfig {
  const plotType = resolveType(type);
  const encodings: IPlotEncodingsOption & { text?: unknown[] } = {};
  if (plotType === 'Pie' || plotType === 'Donut' || plotType === 'Rose')
    encodings.text = [];
  return {
    plots: [
      {
        type: plotType,
        encodings,
        config: {
          ...clone(DEFAULT_PLOT_CONFIG),
          ...perTypePlotConfig(plotType),
        },
      },
    ],
    config: {
      plotAreas: [{ padding: { top: 10, left: 10, right: 10, bottom: 10 } }],
      header: {
        title: 'Data Chart Title',
        padding: { top: 10, left: 10, right: 10, bottom: 10 },
        // Serialized alignment is the string enum value, not an enum reference.
        textStyle: {
          fontSize: 18,
          fontFamily: 'Calibri',
          color: '#555',
          alignment: 'Center' as HAlign,
        },
      },
      dvStyle: {
        fill: { type: 'CssColor', color: '#ffffff' },
        strokeWidth: 1,
        stroke: { type: 'CssColor', color: '#D8D8D8' },
      },
    },
  };
}
