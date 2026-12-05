export function ellipsis(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth || maxWidth <= 0) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}...`).width > maxWidth)
    out = out.slice(0, -1);
  return `${out}...`;
}
