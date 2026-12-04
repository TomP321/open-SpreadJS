/** Paints one progress-line point; unknown `ProgressPointShape` names fall back to a circle. */
export function drawProgressPoint(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  shape: string | undefined,
  color: string,
  rowHeight: number,
): void {
  const r = Math.max(2.5, Math.min(5, rowHeight / 8));
  ctx.fillStyle = color;
  ctx.beginPath();
  switch (shape) {
    case 'diamond':
      ctx.moveTo(px, py - r);
      ctx.lineTo(px + r, py);
      ctx.lineTo(px, py + r);
      ctx.lineTo(px - r, py);
      ctx.closePath();
      break;
    case 'square':
      ctx.rect(px - r, py - r, 2 * r, 2 * r);
      break;
    case 'triangleDown':
      ctx.moveTo(px - r, py - r);
      ctx.lineTo(px + r, py - r);
      ctx.lineTo(px, py + r);
      ctx.closePath();
      break;
    case 'triangleLeft':
      ctx.moveTo(px + r, py - r);
      ctx.lineTo(px + r, py + r);
      ctx.lineTo(px - r, py);
      ctx.closePath();
      break;
    case 'triangleRight':
      ctx.moveTo(px - r, py - r);
      ctx.lineTo(px - r, py + r);
      ctx.lineTo(px + r, py);
      ctx.closePath();
      break;
    case 'triangleUp':
    default:
      ctx.moveTo(px, py - r);
      ctx.lineTo(px + r, py + r);
      ctx.lineTo(px - r, py + r);
      ctx.closePath();
      break;
  }
  ctx.fill();
}
