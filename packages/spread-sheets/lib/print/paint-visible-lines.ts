import type { Style } from '../primitives.ts';
import type { PrintTargetContext } from './target-context.ts';

export function paintVisibleLines(
  ctx: PrintTargetContext,
  lines: string[],
  tx: number,
  ty: number,
  lineHeight: number,
  clipX: number,
  clipRight: number,
  inset: number,
  style: Style,
): void {
  for (const line of lines) {
    // The reference writer DROPS the glyphs that fall outside the printable
    // window instead of clipping them mid-glyph (probes `v2-official-inv.pdf`
    // p4 shows only the visible tail `12,44` of the spilled `TOTALE …`, and
    // `v2-official-zoom150.pdf` p1 cuts `Cliente…` at the page edge). Paint
    // the same visible substring.
    const fullWidth = ctx.measureText(line).width;
    let boxStart: number;
    if (ctx.textAlign === 'center') boxStart = tx - fullWidth / 2;
    else boxStart = ctx.textAlign === 'right' ? tx - fullWidth : tx;
    let shown = line;
    let shownX = tx;
    let shownW = fullWidth;
    if (
      line &&
      (boxStart < clipX - 0.01 || boxStart + fullWidth > clipRight + 0.01)
    ) {
      const xs: number[] = [0];
      for (let i = 0; i < line.length; i++)
        xs.push(ctx.measureText(line.slice(0, i + 1)).width);
      let i0 = -1;
      let i1 = line.length;
      for (let i = 0; i < line.length; i++) {
        if (i0 < 0 && boxStart + xs[i + 1] > clipX) i0 = i;
        if (i0 >= 0 && boxStart + xs[i] >= clipRight) {
          i1 = i;
          break;
        }
      }
      if (i0 < 0) continue;
      shown = line.slice(i0, i1);
      shownX = boxStart + xs[i0];
      shownW = xs[i1] - xs[i0];
      ctx.textAlign = 'left';
    }
    ctx.fillText(shown, shownX, ty);
    if (String(style.textDecoration ?? '').includes('underline')) {
      const w = Math.min(shownW, Math.max(0, clipRight - clipX) - inset * 2);
      let underlineX: number;
      if (ctx.textAlign === 'center') underlineX = shownX - w / 2;
      else underlineX = ctx.textAlign === 'right' ? shownX - w : shownX;
      ctx.fillRect(underlineX, ty + lineHeight / 2 - 1, w, 1);
    }
    ty += lineHeight;
  }
}
