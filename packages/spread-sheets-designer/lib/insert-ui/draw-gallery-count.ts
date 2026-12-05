/**
 * The trial's gallery draws many-sided polygons with their side count and the text box
 * with an "A" — a plain outline of a 10- or 12-sided figure is indistinguishable from a
 * circle at 20 px. Both marks are our own vector strokes (seven-segment digits).
 */
const GALLERY_COUNTS: Record<string, string> = {
  'hor-text-box': 'A',
  heptagon: '7',
  octagon: '8',
  decagon: '10',
  dodecagon: '12',
};
const SEVEN_SEGMENTS: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abged',
  '3': 'abgcd',
  '4': 'fgbc',
  '5': 'afgcd',
  '6': 'afgdec',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcfgd',
};
const SEGMENT_LINES: Record<string, [number, number, number, number]> = {
  a: [0, 0, 1, 0],
  b: [1, 0, 1, 0.5],
  c: [1, 0.5, 1, 1],
  d: [1, 1, 0, 1],
  e: [0, 1, 0, 0.5],
  f: [0, 0.5, 0, 0],
  g: [0, 0.5, 1, 0.5],
};

export function drawGalleryCount(
  ctx: CanvasRenderingContext2D,
  preset: string,
  w: number,
  h: number,
  offX = 0,
  offY = 0,
): void {
  const text = GALLERY_COUNTS[preset];
  if (!text) return;
  ctx.save();
  ctx.strokeStyle = '#707070';
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  if (text === 'A') {
    // Letter A: two legs and a crossbar, centred in the box.
    const cx = offX + w / 2,
      cy = offY + h / 2,
      s = Math.min(w, h) * 0.3;
    ctx.beginPath();
    ctx.moveTo(cx - s, cy + s);
    ctx.lineTo(cx, cy - s);
    ctx.lineTo(cx + s, cy + s);
    ctx.moveTo(cx - s * 0.5, cy + s * 0.3);
    ctx.lineTo(cx + s * 0.5, cy + s * 0.3);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const digits = [...text];
  const dw = Math.min(w, h) * 0.21,
    dh = Math.min(w, h) * 0.34;
  const gap = dw * 0.5;
  const total = digits.length * dw + (digits.length - 1) * gap;
  let x = offX + (w - total) / 2;
  const y = offY + (h - dh) / 2;
  ctx.beginPath();
  for (const digit of digits) {
    for (const key of SEVEN_SEGMENTS[digit] ?? '') {
      const [x0, y0, x1, y1] = SEGMENT_LINES[key];
      ctx.moveTo(x + x0 * dw, y + y0 * dh);
      ctx.lineTo(x + x1 * dw, y + y1 * dh);
    }
    x += dw + gap;
  }
  ctx.stroke();
  ctx.restore();
}
