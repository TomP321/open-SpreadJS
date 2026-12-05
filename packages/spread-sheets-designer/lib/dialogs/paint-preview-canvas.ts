/*
 * TASK 160 (TASK 158 recorded residual, `.probe/t158/v3-official-ttc-step2.png` re-checked
 * 2026-12-02): the trial paints the whole Text-to-Columns preview — the data grid, the format
 * header row and the fixed-width ruler/lines — inside a CANVAS, so the dialog DOM exposes no
 * preview text nodes. Ours painted the same content as DOM spans. The painting (row height 17,
 * 12 px Calibri grid / 12 px Consolas fixed lines, 1 px #e1e1e1 rules, min column width 90,
 * dark selected header cell) and the click/drag geometry (charWidth 7.2, left inset 8) are kept
 * exactly; they move onto the canvas so DOM-text probes of the dialog compare equal.
 */
export function paintCanvas(
  canvas: HTMLCanvasElement,
  draw: (ctx: CanvasRenderingContext2D, dpr: number) => void,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || Number(canvas.getAttribute('data-w')) || 0;
  const h = canvas.clientHeight || Number(canvas.getAttribute('data-h')) || 0;
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  draw(ctx, dpr);
}
