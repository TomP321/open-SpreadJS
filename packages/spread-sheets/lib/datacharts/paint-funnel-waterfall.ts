import type { BoundPlot } from './binding.ts';
import type { Rect, PlotStyle } from './paint-types.ts';
import type { IDataChartConfig } from './types.ts';
import { paintWaterfall } from './paint-waterfall.ts';
import { niceScale } from './paint-scale.ts';
import { DEFAULT_PALETTE } from './data-chart.ts';

export function paintFunnelWaterfall(ctx: CanvasRenderingContext2D, bound: BoundPlot, area: Rect, type: string, palette: string[], style: PlotStyle, plotConfig: IDataChartConfig['plots'][number]['config']) {
    const categories = bound.categories;
    const series = bound.series[0];
    if (!categories.length || !series) return;
    const n = categories.length;
    const values = series.points.map(p => p.value);
    if (/funnel/i.test(type)) {
        paintFunnel(ctx, area, palette, n, values);
        return;
    }
    paintWaterfall(ctx, area, palette, style, plotConfig, categories, n, values);
}

function paintFunnel(ctx: CanvasRenderingContext2D, area: Rect, palette: string[], n: number, values: number[]): void {
    // Trial (measured on the funnel crop, 468x308): one continuous
    // silhouette with n equal-height steps; the top step spans the full
    // plot width and every lower boundary sits at
    // sortedDesc[i] / axisMax * width (445, 203, 186, 144, 144 px for
    // 1097/548/502/390 on a 1200 axis), the last one repeated for the
    // flat neck; the top/bottom sit 4 px inside the area.
    const axisMax = niceScale(0, Math.max(...values, 1)).max;
    const sorted = [...values].sort((a, b) => b - a);
    const edges: number[] = Array.from({ length: n + 1 },
        (_, i) => (i === 0 ? axisMax : sorted[Math.min(i, n - 1)]!) / axisMax);
    const top = area.y + 4;
    const height = area.height - 8;
    const slot = height / n;
    const maxWidth = area.width - 15;
    const cx = area.x + area.width / 2;
    ctx.fillStyle = palette[0] ?? DEFAULT_PALETTE[0];
    ctx.beginPath();
    ctx.moveTo(cx - edges[0]! * maxWidth / 2, top);
    for (let i = 0; i < n; i++) {
        const widthTop = edges[i]! * maxWidth;
        const widthBottom = edges[i + 1]! * maxWidth;
        const y0 = top + i * slot;
        const y1 = top + (i + 1) * slot;
        ctx.lineTo(cx - widthTop / 2, y0);
        ctx.lineTo(cx - widthBottom / 2, y1);
    }
    for (let i = n - 1; i >= 0; i--) {
        const widthTop = edges[i]! * maxWidth;
        const widthBottom = edges[i + 1]! * maxWidth;
        const y0 = top + i * slot;
        const y1 = top + (i + 1) * slot;
        ctx.lineTo(cx + widthBottom / 2, y1);
        ctx.lineTo(cx + widthTop / 2, y0);
    }
    ctx.closePath();
    ctx.fill();
    return;
}
