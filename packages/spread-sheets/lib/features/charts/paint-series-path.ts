/** Stroke a polyline; smooth curves use Catmull-Rom-derived cubic Béziers. */
export function strokeSeriesPath(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  smooth: boolean,
): void {
  ctx.beginPath();
  if (!smooth || points.length < 3) {
    points.forEach((p, i) =>
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y),
    );
  } else {
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      ctx.bezierCurveTo(
        p1.x + (p2.x - p0.x) / 6,
        p1.y + (p2.y - p0.y) / 6,
        p2.x - (p3.x - p1.x) / 6,
        p2.y - (p3.y - p1.y) / 6,
        p2.x,
        p2.y,
      );
    }
  }
  ctx.stroke();
}
