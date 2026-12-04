import type { Rect, PlotStyle } from './paint-types.ts';
import { niceScale } from './paint-scale.ts';
import type { BoundPlot } from './binding.ts';
import { cartesianValueExtent } from './cartesian-extent.ts';
import { colorOf, withAlpha } from './paint-style.ts';

/** Radar web layout (measured black-box on the 468x308 filledRadar crop):
 *  the trial centers the web right of the plot middle (cx = plotCx + 28,
 *  cy = plotCy) and draws an elliptical diamond web (rx = W/2 - 88,
 *  ry = H/2 - 37); data vertices use a circular scale R = ry + 4 over the
 *  STEPPED value-axis max (Sales radar 390..1097 -> axis 1200, not 1097). */
export function radarLayout(area: Rect, extentMin: number, extentMax: number) {
    const cx = area.x + area.width / 2 + 28;
    const cy = area.y + area.height / 2;
    const rx = area.width / 2 - 88;
    const ry = area.height / 2 - 37;
    const radius = Math.max(20, ry + 4);
    const axisMax = Math.max(1, niceScale(Math.min(0, extentMin), extentMax).max);
    return { cx, cy, rx, ry, radius, axisMax };
}

export function paintPolarRadar(ctx: CanvasRenderingContext2D, bound: BoundPlot, area: Rect, type: string, palette: string[], style: PlotStyle) {
    const n = Math.max(3, bound.categories.length);
    const extent = cartesianValueExtent(bound, 'line');
    const { cx, cy, rx, ry, radius, axisMax: max } = radarLayout(area, extent.min, extent.max);
    const angle = (i: number): number => -Math.PI / 2 + (i / n) * Math.PI * 2;
    // Web rings: the trial draws eight thin diamonds (#efefef) with darker
    // spokes (~#d4d4d4), pitch = outerRadius/8 (measured black-box).
    ctx.strokeStyle = '#efefef';
    ctx.lineWidth = 1;
    const rings = 8;
    for (let r = 1; r <= rings; r++) {
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
            const k = r / rings;
            const a = angle(i % n);
            const x = cx + Math.cos(a) * rx * k;
            const y = cy + Math.sin(a) * ry * k;
            if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
    }
    // Spokes + category labels.
    ctx.fillStyle = style.labelColor;
    ctx.font = style.labelFont;
    for (let i = 0; i < n; i++) {
        const a = angle(i);
        ctx.strokeStyle = '#d4d4d4';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
        ctx.stroke();
        const lx = cx + Math.cos(a) * (rx + 12);
        const ly = cy + Math.sin(a) * (ry + 12);
        ctx.textAlign = Math.abs(Math.cos(a)) < 0.3 ? 'center' : Math.cos(a) > 0 ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(bound.categories[i] ?? ''), lx, ly);
    }
    // Series polygons. The trial draws a ~1 px outline plus a filled round
    // marker (diameter ≈ 6 px) in the series colour at every data vertex.
    const filled = /filled/i.test(type);
    bound.series.forEach((s, si) => {
        const color = colorOf(s, si, palette, s.pointColorIndices ? s.pointColorIndices[0] ?? 0 : -1);
        const pts: Array<[number, number]> = [];
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
            const v = s.points[i]?.value ?? 0;
            const rad = (Math.max(0, v) / max) * radius;
            const a = angle(i);
            const x = cx + Math.cos(a) * rad;
            const y = cy + Math.sin(a) * rad;
            pts.push([x, y]);
            if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.closePath();
        if (filled) {
            ctx.fillStyle = withAlpha(color, 0.55);
            ctx.fill();
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = color;
        for (const [x, y] of pts) {
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}
