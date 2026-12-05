import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import { chartInternals } from '../core-internals.ts';

/** "Save as Picture" for charts: rasterize our SVG artwork to PNG and download. */
export function saveChartAsPicture(
  d: Designer,
  chart: GC.Spread.Sheets.Charts.Chart,
): void {
  const extras = chartInternals(chart);
  const markup = String(extras?.svgMarkup?.() ?? '');
  if (!markup) return;
  const width = Number(chart.width()) || 300,
    height = Number(chart.height()) || 200;
  const image = new Image();
  const url = URL.createObjectURL(
    new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }),
  );
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context?.drawImage(image, 0, 0, width, height);
    URL.revokeObjectURL(url);
    const anchor = document.createElement('a');
    anchor.href = canvas.toDataURL('image/png');
    anchor.download = `${String(chart.name())}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };
  image.src = url;
}
