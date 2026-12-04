import { type Rect } from '../rendering-geometry.ts';

// Trial vertical text (`isVerticalText`, task 56 `t56-alignment` capture): one upright glyph per
    // line, pen at cell.x + 6, first baseline cell.y + 14, pitch 17 (11pt, top-anchored, clipped).
export function drawVerticalText(ctx: CanvasRenderingContext2D, rect: Rect, text: string, z: number, indent: number): void {
      ctx.save(); ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.width - 1, rect.height - 1); ctx.clip();
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      for (let i = 0; i < text.length; i++) {
        const yBase = rect.y + 15 * z + i * 17 * z;
        if (yBase - 12 * z > rect.y + rect.height) break;
        ctx.fillText(text[i], rect.x + 6 * z + indent, yBase);
      }
      ctx.restore();
}

    // Trial rotated text (`textOrientation`, task 56 `.probe/t56/probe-t56-rot.json`, isolated 140px
    // cells): baseline start P0 = (cell.x + 1.9 + 13.2*sin(th), cell.y + 14.9 + W*sin(th) -
    // 11.1*sin(th)) for th <= 45deg; for 90deg the pen sits at (cell.right - 11, cell.y + W) reading
    // bottom-to-top, top-anchored. Fitted against 'ab' / 'rotated 45' / 'rot 90 text' at 30/45/90deg;
    // clipped to the cell (outsideInk = 0 in every probe; the 20px-row 90deg cell clips the tail).
export function drawRotatedText(ctx: CanvasRenderingContext2D, rect: Rect, text: string, z: number, orientation: number, measured: number): void {
      const rad = (orientation * Math.PI) / 180, sn = Math.sin(rad);
      const verticalFamily = orientation >= 67.5;
      // Anchor fine-tuned against the `t56-alignment` capture pair (trial vs ours bbox diff).
      const p0x = verticalFamily ? rect.x + rect.width - 7 * z : rect.x + (0.4 + 13.2 * sn) * z;
      const p0y = verticalFamily ? rect.y + measured + 1 * z : rect.y + (17.4 - 11.1 * sn) * z + measured * sn;
      ctx.save(); ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.width - 1, rect.height - 1); ctx.clip();
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.save(); ctx.translate(p0x, p0y); ctx.rotate(-rad);
      for (const line of String(text).split('\n')) ctx.fillText(line, 0, 0);
      ctx.restore();
      ctx.restore();
}
