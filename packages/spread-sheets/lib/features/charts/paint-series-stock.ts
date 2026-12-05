import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import type { Plot } from './paint-series-coordinates.ts';

/**
 * Stock glyphs (trial-measured on a 420x280 chart). A single stock group is
 * laid out one glyph per category, centred in the slot:
 *  - <=3 series -> HiLo-Close: a vertical high..low line with a horizontal
 *    close tick on the right (high = max, low = min over the series);
 *  - 4 series -> OHLC: a hollow body from open..close with wicks to high/low
 *    (series order Open, High, Low, Close).
 * The colour is the group's first series accent (green in the trial). Volume
 * (VHLC/VOHLC) is a separate bar group painted by the bar path; the stock
 * group here sits on the secondary scale.
 */
export function drawStock(
  pc: PaintContext,
  group: PaintGroup,
  plot: Plot,
): void {
  const { ctx } = pc;
  const secondary =
    group.axisGroup !== 0 && pc.model.secondaryScale !== undefined;
  const scale = secondary ? pc.model.secondaryScale! : pc.model.scale;
  const yOf = (v: number) =>
    plot.y + plot.height * (1 - (v - scale.min) / (scale.max - scale.min));
  const count = Math.max(1, group.categories.length);
  const slot = plot.width / count;
  // Trial hard-codes the glyph colours: HiLo-Close in green (32,140,52),
  // the OHLC candle lines in grey (~115), independent of the series accent.
  const n = group.series.length;
  const color = n >= 4 ? 'rgb(115,115,115)' : 'rgb(32,140,52)';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1;
  group.categories.forEach((_, i) => {
    const vals = group.series.map((ser) => ser.values[i] ?? null);
    if (vals.every((v) => v === null)) return;
    const cx = plot.x + slot * i + slot / 2;
    if (n >= 4) {
      // Missing open/close values keep the raw JS arithmetic coercion in yOf; narrowing would skip these candles.
      const [open, close] = [vals[0], vals[n - 1]] as number[];
      const present = vals.filter((v): v is number => v !== null);
      const top = yOf(Math.max(...present));
      const bot = yOf(Math.min(...present));
      // Trial (measured): candle body = rectangle between the first and last
      // series (open..close), 70% of the category slot wide; the wick spans
      // min..max of all four values; the lines are grey rgb(115,115,115).
      const half = slot * 0.35;
      ctx.beginPath();
      ctx.moveTo(cx, top);
      ctx.lineTo(cx, bot);
      ctx.stroke();
      const bTop = Math.min(yOf(open), yOf(close));
      ctx.strokeRect(
        cx - half,
        bTop,
        half * 2,
        Math.max(1, Math.abs(yOf(open) - yOf(close))),
      );
      return;
    }
    const present = vals.filter((v): v is number => v !== null);
    const high = Math.max(...present);
    const low = Math.min(...present);
    const close = present[present.length - 1];
    const half = Math.min(9, slot * 0.14);
    ctx.beginPath();
    ctx.moveTo(cx, yOf(high));
    ctx.lineTo(cx, yOf(low));
    ctx.moveTo(cx, yOf(close));
    ctx.lineTo(cx + half, yOf(close));
    ctx.stroke();
  });
}
