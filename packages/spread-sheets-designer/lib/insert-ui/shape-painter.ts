// Core's internal geometry painters are aliased to Sheetsmith in this workspace.
import { paintShape } from '@mescius/spread-sheets/dist/gc.spread.sheets.internals.js';
import { shapeGalleryThumbBox } from '../commands/insert-shape-aspect.ts';
import {
  roundRectPath,
  PLATE_GLYPH_BOX,
  PLATE_GLYPH_SOLID,
} from './plate-glyph.ts';
import { drawGalleryCount } from './draw-gallery-count.ts';

/** Outlines a gallery preset with the core geometry engine (dark stroke, no fill).
 *  TASK 60 item 3: the trial draws every preset with its own canonical aspect (measured
 *  per tile into `shapeGalleryThumbBox`); the shape fills the cell's larger axis and is
 *  centred on the other one, exactly as the trial's 20px/16px thumbs do.
 *  TASK 63 item 11: the trial's action-button tiles (Home, Information, Back/Forward,
 *  Beginning/End, Return, Document, Sound, Movie, Help) are a rounded plate (measured
 *  stroke #bababa, 1px, box 1.5..18.5 r~2 in the 20px tile) with the glyph drawn inside
 *  it (measured #767676): solid where the trial's glyph is solid, line-drawn where the
 *  trial's is a line drawing (Document, Help, Home's body; Home's roof is solid). */
export const shapePainter =
  (id: string, preset: string, arrows: { start?: boolean; end?: boolean }) =>
  (ctx: CanvasRenderingContext2D, w: number, h: number): void => {
    const [fw, fh] = shapeGalleryThumbBox[id] ?? [1, 1];
    // The table holds the trial's INK box; paths are stroked 1 px centred on the box edge,
    // so the geometry box is the measured ink box minus the stroke spread (~1 CSS per axis).
    const inset = 1.0;
    const bw = Math.max(2, w * fw - inset),
      bh = Math.max(2, h * fh - inset);
    const x = (w - bw) / 2,
      y = (h - bh) / 2;
    // Sharp tips are drawn with mitered joins by default, which overshoot the trial's ink
    // by a pixel or two; round joins keep the strokes inside the measured box.
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const box = PLATE_GLYPH_BOX[id];
    if (box) {
      const s = Math.min(w, h) / 20;
      ctx.save();
      ctx.translate((w - 20 * s) / 2, (h - 20 * s) / 2);
      ctx.scale(s, s);
      ctx.strokeStyle = '#bababa';
      ctx.lineWidth = 1;
      roundRectPath(ctx, 1.5, 1.5, 17, 17, 2.2);
      ctx.stroke();
      const solid = PLATE_GLYPH_SOLID.has(id);
      if (id === 'actionButtonHome') {
        // measured solid roof: apex tile (10,2.9), eaves y 9 (x 2.4..17.6)
        ctx.fillStyle = '#767676';
        ctx.beginPath();
        ctx.moveTo(10, 2.9);
        ctx.lineTo(17.6, 9);
        ctx.lineTo(2.4, 9);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(12.5, 4, 2, 2); // chimney (measured x12.5..14.5, y4..6)
      }
      if (id === 'actionButtonReturn' || id === 'actionButtonSound') {
        /* TASK 63 item 11 — the trial draws these two as single bespoke glyphs rather than
           preset shapes: a solid U-turn arrow (Return: 2 px arms, semicircular bottom, flat
           triangular head) and a trapezoid horn with three dashed rays (Sound). */
        ctx.fillStyle = '#767676';
        ctx.strokeStyle = '#767676';
        if (id === 'actionButtonReturn') {
          ctx.beginPath();
          ctx.moveTo(4, 7.5);
          ctx.lineTo(4, 11.5);
          ctx.arc(9, 11.5, 5, Math.PI, 0, true);
          ctx.lineTo(14, 7);
          ctx.lineTo(16.5, 7);
          ctx.lineTo(13.5, 4);
          ctx.lineTo(10.5, 7);
          ctx.lineTo(12.5, 7);
          ctx.lineTo(12.5, 11.5);
          ctx.arc(9, 11.5, 3.5, 0, Math.PI, false);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(10.5, 7);
          ctx.lineTo(2.5, 9.5);
          ctx.lineTo(2.5, 13);
          ctx.lineTo(10.5, 16.5);
          ctx.closePath();
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.setLineDash([2, 1.6]);
          ctx.beginPath();
          ctx.moveTo(12.6, 6.9);
          ctx.lineTo(16.2, 4.4);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(12.6, 13.7);
          ctx.lineTo(16.2, 16.1);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(12.7, 10.4);
          ctx.lineTo(17, 10.4);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(12.7, 11.4);
          ctx.lineTo(17, 11.4);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      paintShape(ctx, {
        prst: preset,
        x: box[0],
        y: box[1],
        w: box[2],
        h: box[3],
        fill: { visible: solid && id !== 'actionButtonHome', color: '#767676' },
        line: {
          visible: !(solid && id !== 'actionButtonHome'),
          color: '#767676',
          width: 1,
          dash: 0,
        },
        arrow: { start: !!arrows.start, end: !!arrows.end },
      });
      ctx.restore();
      drawGalleryCount(ctx, preset, bw, bh, x, y);
      return;
    }
    paintShape(ctx, {
      prst: preset,
      x,
      y,
      w: bw,
      h: bh,
      fill: { visible: false },
      line: { visible: true, color: '#707070', width: 1, dash: 0 },
      arrow: { start: !!arrows.start, end: !!arrows.end },
    });
    drawGalleryCount(ctx, preset, bw, bh, x, y);
  };
