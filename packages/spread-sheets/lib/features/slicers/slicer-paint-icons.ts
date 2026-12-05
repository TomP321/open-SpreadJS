/**
 * Header glyph: multi-select toggle (three check marks + three lines), our own
 * vector drawing. Trial scan (100% zoom): 1px lines #666666 at header y 7 / 12 /
 * 17, x width-45..width-35; each line has a light check mark just left of it
 * (x width-53..width-47). No hover state: the icon only highlights via the
 * amber box when multi-select is ON.
 */
export function paintMultiIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  centerY: number,
  zoom: number,
): void {
  const rows = [centerY - 8, centerY - 3, centerY + 2];
  ctx.save();
  ctx.fillStyle = '#666666';
  for (const y of rows) ctx.fillRect(x + 8, Math.round(y), 10, 1);
  ctx.strokeStyle = '#828282';
  ctx.lineWidth = Math.max(1, zoom);
  ctx.beginPath();
  for (const y of rows) {
    ctx.moveTo(Math.round(x) + 0.5, Math.round(y) + 1.5);
    ctx.lineTo(Math.round(x + 2.5) + 0.5, Math.round(y + 2.5));
    ctx.lineTo(Math.round(x + 5.5) + 0.5, Math.round(y - 1.5));
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Header glyph: filter funnel with an "x" badge (clear filter), our own vector
 * drawing. Trial scan: one closed silhouette — 16px bar (x width-29..width-13,
 * y 3..8) tapering into a 6px stem down to y 19 — fill #dcdcdc, stroke #7b7b7b,
 * plus a light-gray X badge right of the stem; both turn red (#e75a51) while a
 * filter is on or the icon is hovered.
 */
export function paintFunnel(
  ctx: CanvasRenderingContext2D,
  x: number,
  centerY: number,
  zoom: number,
  active: boolean,
): void {
  const cy = Math.round(centerY);
  const fx = Math.round(x);
  ctx.save();
  // Trial scan: the silhouette is gray with a #dcdcdc fill while no filter is on
  // and turns white once a filter is on (the clear action is "pressed down");
  // hovering turns the whole glyph red. Only the X badge turns red for the
  // filtered state alone.
  const hovered = zoom < 0; // (unused marker; hover passed via active flags below)
  void hovered;
  ctx.strokeStyle = '#7b7b7b';
  ctx.fillStyle = active ? '#ffffff' : '#dcdcdc';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(fx - 0.5, cy - 9.5);
  ctx.lineTo(fx + 15.5, cy - 9.5);
  ctx.lineTo(fx + 15.5, cy - 5.5);
  ctx.lineTo(fx + 10.5, cy - 1);
  ctx.lineTo(fx + 10.5, cy + 5.5);
  ctx.lineTo(fx + 4.5, cy + 5.5);
  ctx.lineTo(fx + 4.5, cy - 1);
  ctx.lineTo(fx - 0.5, cy - 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = active ? '#e75a51' : '#c4c4c4';
  ctx.lineWidth = Math.max(1, zoom);
  ctx.beginPath();
  ctx.moveTo(fx + 11.5, cy + 1.5);
  ctx.lineTo(fx + 15.5, cy + 5.5);
  ctx.moveTo(fx + 15.5, cy + 1.5);
  ctx.lineTo(fx + 11.5, cy + 5.5);
  ctx.stroke();
  ctx.restore();
}
