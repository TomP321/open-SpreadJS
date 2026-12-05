/** Draw the vector glyph of a built-in button image type. All paths are our own. */
export function drawButtonGlyph(
  ctx: CanvasRenderingContext2D,
  imageType: number,
  cx: number,
  cy: number,
  zoom: number,
  color: string,
): void {
  const s = 4 * zoom; // half-size of the glyph box
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1, zoom);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const arrow = (dx: number): void => {
    ctx.beginPath();
    ctx.moveTo(cx - dx * s * 0.5, cy - s * 0.8);
    ctx.lineTo(cx + dx * s * 0.6, cy);
    ctx.lineTo(cx - dx * s * 0.5, cy + s * 0.8);
    ctx.closePath();
    ctx.fill();
  };
  switch (imageType) {
    case 2: // clear: a small circle
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.9, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 3: // cancel
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.7, cy - s * 0.7);
      ctx.lineTo(cx + s * 0.7, cy + s * 0.7);
      ctx.moveTo(cx + s * 0.7, cy - s * 0.7);
      ctx.lineTo(cx - s * 0.7, cy + s * 0.7);
      ctx.stroke();
      break;
    case 4: // ok
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.8, cy + s * 0.1);
      ctx.lineTo(cx - s * 0.2, cy + s * 0.7);
      ctx.lineTo(cx + s * 0.9, cy - s * 0.7);
      ctx.stroke();
      break;
    case 5:
    case 18: // dropdown / expand
      arrow(0);
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.8, cy - s * 0.35);
      ctx.lineTo(cx, cy + s * 0.55);
      ctx.lineTo(cx + s * 0.8, cy - s * 0.35);
      ctx.closePath();
      ctx.fill();
      break;
    case 6: // ellipsis
      for (const dx of [-1, 0, 1]) {
        ctx.beginPath();
        ctx.arc(cx + dx * s * 0.9, cy, Math.max(0.8, 1 * zoom), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 7:
    case 15: // left / spinLeft
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.4, cy - s * 0.8);
      ctx.lineTo(cx - s * 0.6, cy);
      ctx.lineTo(cx + s * 0.4, cy + s * 0.8);
      ctx.stroke();
      break;
    case 8:
    case 16: // right / spinRight
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.4, cy - s * 0.8);
      ctx.lineTo(cx + s * 0.6, cy);
      ctx.lineTo(cx - s * 0.4, cy + s * 0.8);
      ctx.stroke();
      break;
    case 9: // plus
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.8, cy);
      ctx.lineTo(cx + s * 0.8, cy);
      ctx.moveTo(cx, cy - s * 0.8);
      ctx.lineTo(cx, cy + s * 0.8);
      ctx.stroke();
      break;
    case 10: // minus
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.8, cy);
      ctx.lineTo(cx + s * 0.8, cy);
      ctx.stroke();
      break;
    case 11: // undo
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.2, s * 0.8, Math.PI * 1.15, Math.PI * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.9, cy - s * 0.35);
      ctx.lineTo(cx - s * 1.1, cy + s * 0.15);
      ctx.lineTo(cx - s * 0.4, cy - s * 0.05);
      ctx.closePath();
      ctx.fill();
      break;
    case 12: // redo
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.2, s * 0.8, Math.PI * 1.9, Math.PI * 0.85, true);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.9, cy - s * 0.35);
      ctx.lineTo(cx + s * 1.1, cy + s * 0.15);
      ctx.lineTo(cx + s * 0.4, cy - s * 0.05);
      ctx.closePath();
      ctx.fill();
      break;
    case 13: // search
      ctx.beginPath();
      ctx.arc(cx - s * 0.2, cy - s * 0.2, s * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.3, cy + s * 0.3);
      ctx.lineTo(cx + s * 0.9, cy + s * 0.9);
      ctx.stroke();
      break;
    case 14: // separator
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx, cy + s);
      ctx.stroke();
      break;
    case 17: // collapse
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.8, cy + s * 0.35);
      ctx.lineTo(cx, cy - s * 0.55);
      ctx.lineTo(cx + s * 0.8, cy + s * 0.35);
      ctx.closePath();
      ctx.fill();
      break;
    default:
      break; // none / custom handled by the caller
  }
  ctx.restore();
}
