import type { BoundPlot } from './binding.ts';
import type { Rect, PlotStyle } from './paint-types.ts';
import { colorAt } from './polar-layout.ts';

export function paintTree(
  chart: unknown,
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  area: Rect,
  palette: string[],
  style: PlotStyle,
): void {
  void chart;
  // Trial: the treemap tiles the colour values; without a colour encoding it
  // paints one root block (hierarchy categories are ignored).
  const tiles = bound.legend.filter((item) => item.length);
  if (tiles.length <= 1) {
    // Trial (measured): the single root block is inset ~14 px on every side.
    ctx.fillStyle = colorAt(palette, 0);
    ctx.fillRect(
      area.x + 14,
      area.y + 14,
      Math.max(1, area.width - 29),
      Math.max(1, area.height - 29),
    );
    return;
  }
  const first = bound.series[0];
  const values = tiles.map((_, i) =>
    Math.max(0.0001, first?.points[i]?.value ?? 1),
  );
  const rects = squarify(values, area);
  tiles.forEach((label, index) => {
    const rect = rects[index]!;
    ctx.fillStyle = colorAt(
      palette,
      first?.pointColorIndices?.[index] ?? index,
    );
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    ctx.fillStyle = '#ffffff';
    ctx.font =
      '12px ' + (style.labelFont.split('px ')[1] ?? 'Calibri, sans-serif');
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    if (rect.width > 24 && rect.height > 14)
      ctx.fillText(String(label), rect.x + 3, rect.y + 3);
  });
}

function squarify(values: number[], rect: Rect): Rect[] {
  const out: Rect[] = new Array(values.length);
  const total = values.reduce((a, b) => a + b, 0) || 1;
  const areas = values.map((v) => (v / total) * rect.width * rect.height);
  let current: Rect = { ...rect };
  let i = 0;
  const worst = (row: number[], side: number, areaSum: number): number => {
    const s2 = areaSum * areaSum;
    const max = Math.max(...row);
    const min = Math.min(...row);
    return Math.max((side * side * max) / s2, s2 / (side * side * min));
  };
  while (i < values.length) {
    const horizontal = current.width >= current.height;
    const side = horizontal ? current.height : current.width;
    const row: number[] = [areas[i]!];
    let j = i + 1;
    while (j < areas.length) {
      const withNext = [...row, areas[j]!];
      if (
        worst(withNext, side, row.reduce((a, b) => a + b, 0) + areas[j]!) <=
        worst(
          row,
          side,
          row.reduce((a, b) => a + b, 0),
        )
      ) {
        row.push(areas[j]!);
        j++;
      } else break;
    }
    const rowSum = row.reduce((a, b) => a + b, 0);
    const thickness = rowSum / side;
    let offset = 0;
    row.forEach((areaValue, k) => {
      const length = areaValue / thickness;
      out[i + k] = horizontal
        ? {
            x: current.x,
            y: current.y + offset,
            width: thickness,
            height: length,
          }
        : {
            x: current.x + offset,
            y: current.y,
            width: length,
            height: thickness,
          };
      offset += length;
    });
    if (horizontal) {
      current = {
        x: current.x + thickness,
        y: current.y,
        width: Math.max(0, current.width - thickness),
        height: current.height,
      };
    } else {
      current = {
        x: current.x,
        y: current.y + thickness,
        width: current.width,
        height: Math.max(0, current.height - thickness),
      };
    }
    i += row.length;
  }
  return out;
}
