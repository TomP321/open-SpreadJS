import type { SparklineOptions } from './sparkline-setting.ts';
import { resolveColor } from '../colors.ts';
export function paintSparkline(
  ctx: CanvasRenderingContext2D,
  data: (number | null)[],
  type: number,
  settings: SparklineOptions,
  x: number,
  y: number,
  w: number,
  h: number,
  groupValues: number[] = [],
): void {
  const values =
    settings.displayEmptyCellsAs === 1 ? data.map((n) => n ?? 0) : data;
  const numeric = values.filter((n): n is number => n !== null);
  if (!numeric.length) return;
  let min: number;
  if (settings.minAxisType === 2) min = Number(settings.manualMin);
  else
    min = Math.min(
      ...(settings.minAxisType === 1 && groupValues.length
        ? groupValues
        : numeric),
    );
  let max: number;
  if (settings.maxAxisType === 2) max = Number(settings.manualMax);
  else
    max = Math.max(
      ...(settings.maxAxisType === 1 && groupValues.length
        ? groupValues
        : numeric),
    );
  // Reserve the cell's trailing grid pixel as well as the chart inset. Bars
  // use a smaller inset than lines, whose markers need extra breathing room.
  const inset = type === 0 ? 4 : 2,
    left = x + inset,
    top = y + inset;
  const width = Math.max(0, w - (type === 0 ? 10 : 5)),
    height = Math.max(0, h - inset * 2 - 1);
  const lo = type === 0 ? min : Math.min(0, min),
    hi = type === 0 ? max : Math.max(0, max);
  const scale = (n: number) =>
    top + height - ((n - lo) / (hi === lo ? 1 : hi - lo)) * height;
  const base =
    type === 2
      ? top + height / 2
      : Math.max(top, Math.min(top + height, scale(0)));
  const color = (value: number, index: number) => {
    if (settings.showLow && value === min) return settings.lowMarkerColor;
    if (settings.showHigh && value === max) return settings.highMarkerColor;
    if (settings.showFirst && index === 0) return settings.firstMarkerColor;
    if (settings.showLast && index === values.length - 1)
      return settings.lastMarkerColor;
    if (settings.showNegative && value < 0) return settings.negativeColor;
    return type === 0 ? settings.markersColor : settings.seriesColor;
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w - 1, h - 1);
  ctx.clip();
  const cx = (i: number) =>
    left +
    (((settings.rightToLeft ? values.length - 1 - i : i) + 0.5) * width) /
      Math.max(1, values.length);
  if (type === 0) {
    ctx.strokeStyle = resolveColor(String(settings.seriesColor));
    ctx.lineWidth = Number(settings.lineWeight);
    ctx.beginPath();
    let connected = false;
    values.forEach((value, i) => {
      if (value === null) {
        if (settings.displayEmptyCellsAs !== 2) connected = false;
        return;
      }
      const py = min === max ? top + height / 2 : scale(value);
      if (connected) ctx.lineTo(cx(i), py);
      else ctx.moveTo(cx(i), py);
      connected = true;
    });
    ctx.stroke();
    values.forEach((value, i) => {
      if (value === null) return;
      if (
        settings.showMarkers ||
        (settings.showLow && value === min) ||
        (settings.showHigh && value === max) ||
        (settings.showFirst && i === 0) ||
        (settings.showLast && i === values.length - 1) ||
        (settings.showNegative && value < 0)
      ) {
        ctx.fillStyle = resolveColor(String(color(value, i)));
        const px = cx(i),
          py = min === max ? top + height / 2 : scale(value);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
    });
  } else {
    const slot = width / values.length;
    values.forEach((value, position) => {
      if (value === null || (value === 0 && type === 2)) return;
      const index = settings.rightToLeft
        ? values.length - 1 - position
        : position;
      let end: number;
      if (type === 2) end = value > 0 ? top : top + height;
      else end = scale(value);
      ctx.fillStyle = resolveColor(String(color(value, position)));
      ctx.fillRect(
        left + Math.round((index + 0.25) * slot),
        Math.min(base, end),
        Math.max(1, Math.round(slot * 0.5)),
        Math.max(1, Math.abs(base - end)),
      );
    });
  }
  if (settings.displayXAxis && lo < 0 && hi > 0) {
    ctx.strokeStyle = resolveColor(String(settings.axisColor));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, Math.floor(base) + 0.5);
    ctx.lineTo(left + width + (type === 0 ? 1 : 0), Math.floor(base) + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}
