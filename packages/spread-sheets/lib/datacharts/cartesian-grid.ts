import type { CartesianFrame } from './paint-types.ts';
import { isHorizontal } from './cartesian-extent.ts';
import { AXIS_LABEL_FONT } from './cartesian-layout.ts';
import { formatTick } from './paint-text.ts';

export function paintGrid(ctx: CanvasRenderingContext2D, frame: CartesianFrame, type: string, categories: string[]) {
    const { plot, scale } = frame;
    const horizontal = isHorizontal(type);
    ctx.strokeStyle = frame.style.gridColor;
    ctx.lineWidth = 1;
    // Trial (measured on the column/line/waterfall crops): light gridlines on
    // EVERY tick above the axis minimum (including the maximum, which gets a
    // full-width line at the plot top); the minimum itself is the dark axis.
    for (const tick of scale.ticks.slice(1)) {
        ctx.beginPath();
        if (horizontal) {
            const x = plot.x + ((tick - scale.min) / (scale.max - scale.min)) * plot.width;
            ctx.moveTo(Math.round(x) + 0.5, plot.y);
            ctx.lineTo(Math.round(x) + 0.5, plot.y + plot.height);
        } else {
            const y = plot.y + plot.height - ((tick - scale.min) / (scale.max - scale.min)) * plot.height;
            ctx.moveTo(plot.x, Math.round(y) + 0.5);
            ctx.lineTo(plot.x + plot.width, Math.round(y) + 0.5);
        }
        ctx.stroke();
    }
    void categories;
}

export function paintTickLabels(ctx: CanvasRenderingContext2D, frame: CartesianFrame, type: string, categories: string[]) {
    const { plot, scale, style } = frame;
    const horizontal = isHorizontal(type);
    ctx.fillStyle = style.labelColor;
    ctx.font = AXIS_LABEL_FONT(style);
    ctx.textBaseline = 'middle';
    // Trial (measured): labels sit ~10 px past the plot edge, centred on the tick.
    for (const tick of scale.ticks) {
        const ratio = (tick - scale.min) / (scale.max - scale.min);
        const text = formatTick(tick, type, frame.axisFormat);
        if (horizontal) {
            const x = plot.x + ratio * plot.width;
            ctx.textAlign = 'center';
            ctx.fillText(text, x, plot.y + plot.height + 10);
        } else {
            const y = plot.y + plot.height - ratio * plot.height;
            ctx.textAlign = 'right';
            ctx.fillText(text, plot.x - 4, y);
        }
    }
    // Category labels along the band axis (area charts: edge-mapped points).
    if (categories.length) {
        ctx.fillStyle = style.labelColor;
        const edgeLike = /area/i.test(type) && categories.length > 1;
        for (let i = 0; i < categories.length; i++) {
            const slot = horizontal ? categories.length - 1 - i : i;
            // Trial (measured on the area crops): area category labels sit on a
            // slightly inset edge-to-edge ladder (centers [x+3 .. right-14]) and
            // a few px lower than the band charts'.
            const center = edgeLike && !horizontal
                ? (3 + (i / (categories.length - 1)) * (plot.width - 17)) / plot.width
                : (slot + 0.5) / categories.length;
            if (horizontal) {
                const y = plot.y + center * plot.height;
                ctx.textAlign = 'right';
                ctx.fillText(String(categories[i]), plot.x - 11, y);
            } else {
                const x = plot.x + center * plot.width;
                ctx.textAlign = 'center';
                ctx.fillText(String(categories[i]), x, plot.y + plot.height + (edgeLike ? 19 : 13));
            }
        }
    }
}
