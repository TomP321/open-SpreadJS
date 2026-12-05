import { drawSparklineRecord } from './sparkline-draw.ts';
import { sparklineDefaults } from './sparkline-setting.ts';
import type { SparklineOptions } from './sparkline-setting.ts';
import { paintSparkline } from './sparkline-paint-classic.ts';
import { resolveColor } from '../colors.ts';
/** Paints the small-chart values returned by the formula engine. */
export function paintFormulaSparkline(
  ctx: CanvasRenderingContext2D,
  spark: { name: string; value: Record<string, unknown> },
  x: number,
  y: number,
  w: number,
  h: number,
  sheet?: unknown,
): void {
  const value = spark.value;
  // The advanced chart sparklines have their own painters (sparkline-draw.ts).
  if (drawSparklineRecord(ctx, spark.name, value, x, y, w, h, sheet)) return;
  if (/^(LINE|COLUMN|WINLOSS)/.test(spark.name)) {
    // The series recorder supplies a matrix; retain its permissive raw-value contract.
    const matrix = (value.values as unknown[]).map((row): unknown[] =>
      Array.isArray(row) ? row : [row],
    );
    const orientation = Number(value.dataOrientation);
    const data = (
      orientation === 0 ? matrix.map((row) => row[0]) : (matrix[0] ?? [])
    ).map((n) => (typeof n === 'number' ? n : null));
    // Settings originate in the formula record, not in a nominal SparklineSetting instance.
    const options = {
      ...sparklineDefaults,
      ...(value.setting as { options?: SparklineOptions })?.options,
    };
    paintSparkline(ctx, data, Number(value.sparklineType), options, x, y, w, h);
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w - 1, h - 1);
  ctx.clip();
  if (spark.name === 'PIESPARKLINE') {
    // The pie recorder provides values and color strings without runtime shape validation.
    const values = (value.values as unknown[])
        .map(Number)
        .filter(Number.isFinite),
      colors = (value.colors ?? []) as string[];
    if (!values.length) {
      ctx.restore();
      return;
    }
    const total = values.reduce((sum, n) => sum + Math.abs(n), 0),
      radius = Math.max(0, (Math.min(w, h) - 9) / 2);
    let angle = -Math.PI / 2;
    const palette = ['#a9a9a9', '#878787', '#515151', '#202020', '#060606'];
    values.forEach((n, i) => {
      const end = angle + (Math.abs(n) / (total || 1)) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + (w - 1) / 2, y + (h - 1) / 2);
      ctx.arc(x + (w - 1) / 2, y + (h - 1) / 2, radius, angle, end);
      ctx.closePath();
      ctx.fillStyle = resolveColor(colors[i] || palette[i % palette.length]);
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 1;
      ctx.stroke();
      angle = end;
    });
    ctx.restore();
    return;
  }
  if (spark.name === 'HBARSPARKLINE' || spark.name === 'VBARSPARKLINE') {
    const fraction = Math.max(-1, Math.min(1, Number(value.value) || 0)),
      color = String(value.colorScheme ?? '') || 'gray';
    const scheme = color.includes('-') ? color.split('-') : [color];
    ctx.fillStyle = resolveColor(scheme[0] || 'gray');
    const thick = Number(value.barHeight ?? value.barWidth);
    if (spark.name === 'HBARSPARKLINE') {
      const height =
        Number.isFinite(thick) && thick > 0 ? Math.min(h - 2, thick) : h - 4;
      ctx.fillRect(
        x + 2,
        y + (h - height) / 2,
        (w - 4) * Math.abs(fraction),
        height,
      );
    } else {
      const width =
        Number.isFinite(thick) && thick > 0 ? Math.min(w - 2, thick) : w - 4;
      ctx.fillRect(
        x + (w - width) / 2,
        y + h - 2 - (h - 4) * Math.abs(fraction),
        width,
        (h - 4) * Math.abs(fraction),
      );
    }
    if (value.axisVisible) {
      ctx.strokeStyle = resolveColor(scheme[1] ?? '#595959');
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (spark.name === 'HBARSPARKLINE') {
        ctx.moveTo(x + 1, Math.round(y + h / 2) + 0.5);
        ctx.lineTo(x + w - 1, Math.round(y + h / 2) + 0.5);
      } else {
        ctx.moveTo(Math.round(x + w / 2) + 0.5, y + 1);
        ctx.lineTo(Math.round(x + w / 2) + 0.5, y + h - 1);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (spark.name === 'AREASPARKLINE') {
    // The area recorder supplies raw points, with the original nullish fallback.
    const values = (value.points as unknown[]) ?? [],
      numeric = values.map(Number);
    const min = Number.isFinite(Number(value.mini))
      ? Number(value.mini)
      : Math.min(0, ...numeric.filter(Number.isFinite));
    const max = Number.isFinite(Number(value.maxi))
      ? Number(value.maxi)
      : Math.max(0, ...numeric.filter(Number.isFinite));
    const positive = String(value.colorPositive ?? '') || '#787878',
      negative = String(value.colorNegative ?? '') || '#c00000';
    const py = (v: number) =>
      y + h - 2 - ((v - min) / (max === min ? 1 : max - min)) * (h - 4);
    const px = (i: number) =>
      x + 2 + (i / Math.max(1, numeric.length - 1)) * (w - 4);
    const zero = py(0);
    ctx.beginPath();
    ctx.moveTo(px(0), zero);
    numeric.forEach((v, i) => ctx.lineTo(px(i), py(v)));
    ctx.lineTo(px(numeric.length - 1), zero);
    ctx.closePath();
    ctx.fillStyle = resolveColor(positive);
    ctx.fill();
    numeric.forEach((v, i) => {
      if (
        !Number.isFinite(v) ||
        v >= 0 ||
        i + 1 >= numeric.length ||
        !Number.isFinite(numeric[i + 1]!)
      )
        return;
      ctx.beginPath();
      ctx.moveTo(px(i), zero);
      ctx.lineTo(px(i), py(v));
      ctx.lineTo(px(i + 1), py(Math.max(0, numeric[i + 1]!)));
      ctx.lineTo(px(i + 1), zero);
      ctx.closePath();
      ctx.fillStyle = resolveColor(negative);
      ctx.fill();
    });
    for (const line of [value.line1, value.line2]) {
      const level = Number(line);
      if (!Number.isFinite(level)) continue;
      ctx.strokeStyle = resolveColor(positive);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 2, py(level) + 0.5);
      ctx.lineTo(x + w - 2, py(level) + 0.5);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  ctx.restore();
}
