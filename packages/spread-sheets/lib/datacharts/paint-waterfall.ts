import type { Rect, PlotStyle } from './paint-types.ts';
import type { IDataChartConfig } from './types.ts';
import { niceScale } from './paint-scale.ts';
import { legendMaxWidth, paintLegend } from './paint-legend.ts';
import { formatNumber } from './binding.ts';
import { inkWidth } from './paint-text.ts';
import { DEFAULT_PALETTE } from './data-chart.ts';

export function paintWaterfall(ctx: CanvasRenderingContext2D, area: Rect, palette: string[], style: PlotStyle, plotConfig: IDataChartConfig["plots"][number]["config"], categories: string[], n: number, values: number[]): void {
    // Waterfall: cumulative floating bars, legend Increase/Decrease/Total.
    const total = values.reduce((acc, v) => acc + v, 0);
    const showTotal = plotConfig?.waterfall?.showTotal !== false;
    const cumulative = [...values];
    for (let i = 1; i < cumulative.length; i++) cumulative[i] += cumulative[i - 1];
    const all = showTotal ? [...cumulative, total] : cumulative;
    const min = Math.min(0, ...all);
    const max = Math.max(0, ...all);
    const scale = niceScale(min, max);
    const span = scale.max - scale.min || 1;
    // Waterfall: cumulative bars, legend Increase/Decrease/Total. Trial (measured
    // in box coordinates; our canvas sits 4 px inside): box plot [49,362]x[12,266]
    // in the 468x308 crop; the value axis is split into one band per CATEGORY
    // PLUS the extra Total band (5 bands for 4 rows), the bar is 71.5% of the
    // band, the value axis is 0..3000 step 500 for data to 2539, and light
    // gridlines sit on every tick except the minimum.
    const legend = ['Increase', 'Decrease', 'Total'];
    const legendWidth = Math.max(64, legendMaxWidth(ctx, legend, style) + 48);
    const valueLabels = scale.ticks.map(t => formatNumber(t));
    const gutter = Math.max(...valueLabels.map(t => inkWidth(ctx, t, style.labelFont)));
    const left = area.x + 14 + gutter + 4;
    const right = area.x + area.width - legendWidth;
    const top = area.y + 8;
    const bottom = area.y + area.height - 38;
    const plot = { x: left, y: top, width: Math.max(10, right - left), height: Math.max(10, bottom - top) };
    const bands = n + (showTotal ? 1 : 0);
    const band = plot.width / bands;
    const barWidth = band * 0.715;
    const y = (v: number): number => plot.y + plot.height - ((v - scale.min) / span) * plot.height;
    ctx.strokeStyle = style.gridColor;
    ctx.lineWidth = 1;
    // Gridlines for every tick except the axis minimum (trial behaviour).
    for (const tick of scale.ticks.slice(1)) {
        const yy = Math.round(y(tick)) + 0.5;
        ctx.beginPath(); ctx.moveTo(plot.x, yy); ctx.lineTo(plot.x + plot.width, yy); ctx.stroke();
    }
    // Dark axis line at the minimum (bottom).
    ctx.strokeStyle = '#a6a6a6';
    ctx.beginPath();
    ctx.moveTo(plot.x, Math.round(y(scale.min)) + 0.5);
    ctx.lineTo(plot.x + plot.width, Math.round(y(scale.min)) + 0.5);
    ctx.stroke();
    ctx.fillStyle = style.labelColor;
    ctx.font = style.labelFont;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const tick of scale.ticks) ctx.fillText(formatNumber(tick), plot.x - 4, y(tick));
    let running = 0;
    const upColor = palette[0] ?? DEFAULT_PALETTE[0];
    const downColor = palette[1] ?? DEFAULT_PALETTE[1];
    const totalColor = palette[2] ?? DEFAULT_PALETTE[2];
    ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
        const from = running;
        running += values[i];
        const cx = plot.x + (i + 0.5) * band;
        const y0 = y(Math.max(from, running));
        const y1 = y(Math.min(from, running));
        ctx.fillStyle = values[i] >= 0 ? upColor : downColor;
        ctx.fillRect(cx - barWidth / 2, y0, barWidth, Math.max(1, y1 - y0));
        ctx.fillStyle = style.labelColor;
        ctx.textAlign = 'center';
        ctx.fillText(String(categories[i]), cx, plot.y + plot.height + 13);
    }
    if (showTotal) {
        const cx = plot.x + (n + 0.5) * band;
        const y0 = y(Math.max(0, total));
        const y1 = y(Math.min(0, total));
        ctx.fillStyle = totalColor;
        ctx.fillRect(cx - barWidth / 2, y0, barWidth, Math.max(1, y1 - y0));
        ctx.fillStyle = style.labelColor;
        ctx.textAlign = 'center';
        ctx.fillText(String(plotConfig?.waterfall?.totalLabel ?? 'Total'), cx, plot.y + plot.height + 13);
    }
    paintLegend(ctx, legend, { x: plot.x + plot.width, y: plot.y, width: legendWidth, height: plot.height }, [upColor, downColor, totalColor], style);
}
