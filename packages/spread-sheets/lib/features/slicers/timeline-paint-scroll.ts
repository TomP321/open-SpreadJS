import {
  SCROLL_BUTTON,
  SCROLL_HEIGHT,
  SCROLL_TOP,
} from './timeline-geometry.ts';
import type { TimelineLayout } from './timeline-layout.ts';

function scrollButton(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  direction: -1 | 1,
  enabled: boolean,
): void {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y + 2, SCROLL_BUTTON, SCROLL_HEIGHT - 4);
  ctx.strokeStyle = '#b7c3cf';
  ctx.strokeRect(x + 0.5, y + 2.5, SCROLL_BUTTON - 1, SCROLL_HEIGHT - 5);
  ctx.fillStyle = enabled ? '#666666' : '#c4c4c4';
  const cx = x + SCROLL_BUTTON / 2;
  const cy = y + SCROLL_HEIGHT / 2;
  ctx.beginPath();
  ctx.moveTo(cx + 2.4 * direction, cy - 3);
  ctx.lineTo(cx - 2 * direction, cy);
  ctx.lineTo(cx + 2.4 * direction, cy + 3);
  ctx.closePath();
  ctx.fill();
}

export function paintTimelineScrollbar(
  ctx: CanvasRenderingContext2D,
  layout: TimelineLayout,
): void {
  // Bottom scrollbar strip.
  const total = layout.buckets.length;
  const trackLeft = layout.barLeft + SCROLL_BUTTON + 2;
  const trackRight = layout.barRight - SCROLL_BUTTON - 2;
  const trackWidth = Math.max(10, trackRight - trackLeft);
  ctx.fillStyle = '#eef3f9';
  ctx.fillRect(trackLeft, SCROLL_TOP + 3, trackWidth, SCROLL_HEIGHT - 6);
  ctx.strokeStyle = '#c9d7e6';
  ctx.strokeRect(
    trackLeft + 0.5,
    SCROLL_TOP + 3.5,
    trackWidth - 1,
    SCROLL_HEIGHT - 7,
  );
  const thumb =
    total > layout.capacity
      ? Math.max(28, Math.round((trackWidth * layout.capacity) / total))
      : trackWidth - 1;
  const maxFirst = Math.max(1, total - layout.capacity);
  const thumbX =
    total > layout.capacity
      ? trackLeft + Math.round(((trackWidth - thumb) * layout.first) / maxFirst)
      : trackLeft;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(thumbX, SCROLL_TOP + 3, thumb, SCROLL_HEIGHT - 6);
  ctx.strokeStyle = '#adb9c6';
  ctx.strokeRect(thumbX + 0.5, SCROLL_TOP + 3.5, thumb - 1, SCROLL_HEIGHT - 7);
  scrollButton(ctx, layout.barLeft, SCROLL_TOP, 1, layout.first > 0);
  scrollButton(
    ctx,
    layout.barRight - SCROLL_BUTTON,
    SCROLL_TOP,
    -1,
    layout.first < total - layout.capacity,
  );
}
