import type { Palette } from './glyph-palette.ts';
import { symbolPath } from './glyph-symbol.ts';

/** Trial triangles (probe masks on `m4-icon-sets-gallery`): flat `palette.fill` bodies with a 1px
 * dark rim inside the ink. `threeTriangles`: down-triangle top y2 x2..16 apex (10,12.8); flat bar
 * y4..10.7; up-triangle base y12.5 apex (9.5,2). `threeSigns` up-triangle is taller: base y14.5. */
export function paintTrialTriangle(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  z: number,
  shape: 'down' | 'bar' | 'up' | 'upTall',
  palette: Palette,
): void {
  ctx.save();
  ctx.beginPath();
  if (shape === 'bar') ctx.rect(fx + 2 * z, fy + 4 * z, 14 * z, 6.7 * z);
  else {
    let triangle: [number, number][];
    if (shape === 'down')
      triangle = [
        [2, 2],
        [16, 2],
        [10, 12.8],
      ];
    else if (shape === 'up')
      triangle = [
        [2, 12.5],
        [16, 12.5],
        [9.5, 2],
      ];
    else
      triangle = [
        [2, 14.5],
        [17.5, 14.5],
        [10.5, 2],
      ];
    triangle.forEach(([x, y], i) =>
      i
        ? ctx.lineTo(fx + x * z, fy + y * z)
        : ctx.moveTo(fx + x * z, fy + y * z),
    );
    ctx.closePath();
  }
  ctx.fillStyle = palette.fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = 2 * z;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/** Trial `threeSymbolsCircled`: solid coloured disc (ellipse centre (8.3, 7.6), rx 8.3 ry 7.7)
 * with a white symbol (stroke ≈ 2.5px) and a dark rim blended into the edge. */
export function paintTrialSymbolCircle(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  z: number,
  kind: 'cross' | 'bang' | 'check',
  palette: Palette,
): void {
  const cx = fx + 8.3 * z,
    cy = fy + 7.6 * z;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 8.3 * z, 7.7 * z, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = 2 * z;
  ctx.stroke();
  ctx.restore();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5 * z;
  symbolPath(ctx, kind, cx, cy, 16.5 * z);
  ctx.stroke();
  if (kind === 'bang') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy + 16.5 * 0.21 * z, 1.3 * z, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
