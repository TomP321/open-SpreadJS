import type { DesignerApi as Designer } from '../designer-api.ts';
import { eachSelectedChart } from '../contextual-actions/chart-selection.ts';
import type { ShapeStyleTilePreset } from '../ribbon/gallery-controls/shape-style-presets.ts';

const rgb = (hex: string): string => {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) =>
    Number.parseInt(value.slice(offset, offset + 2), 16),
  );
  return `rgb(${channels.join(',')})`;
};

/** A Shape Format quick style on a selected chart: the chart area takes the style's fill, ink and border colour (reference). */
export function applyStyleToCharts(
  d: Designer,
  preset: ShapeStyleTilePreset,
): void {
  eachSelectedChart(d, (chart) => {
    const area: Record<string, unknown> = chart.chartArea() ?? {};
    // The core answers the chart area as a plain JSON record; its border entry is one as well.
    const border = (area.border ?? {}) as Record<string, unknown>;
    chart.chartArea({
      ...area,
      backColor: rgb(preset.fill),
      color: rgb(preset.text),
      border: { ...border, color: rgb(preset.line) },
    });
  });
}
