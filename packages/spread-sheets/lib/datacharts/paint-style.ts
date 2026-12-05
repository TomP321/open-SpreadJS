import { asRecord } from '../object-access.ts';
import type { IPaletteItemOption, IDataChartConfig } from './types.ts';
import { DEFAULT_PALETTE } from './data-chart.ts';
import type { PlotStyle } from './paint-types.ts';
import type { BoundPlot } from './binding.ts';

const FONT_STACK = 'Calibri, "Segoe UI", Arial, sans-serif';

export function css(color: unknown, fallback: string): string {
  if (typeof color === 'string') return color;
  const obj = asRecord(color);
  if (obj && typeof obj.color === 'string') return obj.color;
  return fallback;
}

export function font(
  spec:
    | {
        fontSize?: number;
        fontFamily?: string;
        fontWeight?: string;
        fontStyle?: string;
      }
    | undefined,
  fallbackSize = 12,
): string {
  const size = Number(spec?.fontSize ?? fallbackSize);
  const family = String(spec?.fontFamily ?? FONT_STACK);
  const weight = spec?.fontWeight ? `${spec.fontWeight} ` : '';
  const style = String(spec?.fontStyle ?? '') === 'Italic' ? 'italic ' : '';
  return `${style}${weight}${size}px ${family}`;
}

export function paletteFor(
  plot: { config?: { palette?: string[] } },
  _configPalette: IPaletteItemOption[] | undefined,
): string[] {
  // Trial-measured: only the plot-level palette is honoured; the top-level
  // config.palette does not affect the colours of the marks.
  if (Array.isArray(plot.config?.palette) && plot.config!.palette!.length)
    return plot.config!.palette!;
  return DEFAULT_PALETTE;
}

export function plotStyleOf(config: IDataChartConfig): PlotStyle {
  const textStyle =
    config.config?.plotAreas?.[0]?.textStyle ?? config.config?.textStyle;
  return {
    gridColor: '#efefef',
    axisColor: '#d8d8d8',
    labelColor: css(textStyle?.color, '#555555'),
    labelFont: font(textStyle, 12),
  };
}

export function legendItems(bound: BoundPlot): string[] {
  return bound.legend ?? [];
}

export function colorOf(
  series: { seriesColorIndex: number },
  seriesIndex: number,
  palette: string[],
  pointColorIndex: number,
): string {
  const index =
    pointColorIndex >= 0 ? pointColorIndex : series.seriesColorIndex;
  return (
    palette[index % palette.length] ??
    DEFAULT_PALETTE[index % DEFAULT_PALETTE.length]
  );
}

export function withAlpha(color: string, alpha: number): string {
  const hex = /^#([0-9a-f]{6})$/i.exec(color);
  if (!hex) return color;
  const n = parseInt(hex[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
