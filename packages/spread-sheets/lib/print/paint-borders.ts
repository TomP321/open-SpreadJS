import { LineBorder, type Style } from '../primitives.ts';
import { resolveColor } from '../colors.ts';
import type { PrintTargetContext, RectXYWH } from './target-context.ts';

function borderStyleOf(border: unknown): number {
  if (border instanceof LineBorder) return Number(border.style) || 0;
  // Imported borders can be plain records rather than LineBorder instances.
  if (border && typeof border === 'object')
    return Number((border as { style?: unknown }).style) || 0;
  return 0;
}
function borderColorOf(border: unknown, fallback: string): string {
  if (border instanceof LineBorder)
    return resolveColor(String(border.color ?? fallback));
  // Imported borders can carry an optional colour without the LineBorder prototype.
  if (border && typeof border === 'object')
    return resolveColor(
      String((border as { color?: unknown }).color ?? fallback),
    );
  return fallback;
}
function borderWidth(style: number): number {
  if (style === 6) return 4;
  if ([2, 8, 10, 12, 13].includes(style)) return 3;
  return [5, 9, 11].includes(style) ? 2 : 1;
}

const DASH_PATTERNS: Record<number, number[]> = {
  3: [3, 1],
  4: [2, 2],
  7: [1, 1],
  8: [9, 3],
  9: [8, 2, 2, 2],
  10: [9, 3, 3, 3],
  11: [9, 3, 3, 3, 3, 3],
  12: [9, 3, 3, 3, 3, 3],
  13: [11, 1, 5, 1],
};

export function drawBorders(
  ctx: PrintTargetContext,
  style: Style,
  rect: RectXYWH,
  scale: number,
): void {
  const sides: [unknown, number, number, number, number][] = [
    [style.borderTop, rect.x, rect.y, rect.x + rect.width, rect.y],
    [
      style.borderBottom,
      rect.x,
      rect.y + rect.height,
      rect.x + rect.width,
      rect.y + rect.height,
    ],
    [style.borderLeft, rect.x, rect.y, rect.x, rect.y + rect.height],
    [
      style.borderRight,
      rect.x + rect.width,
      rect.y,
      rect.x + rect.width,
      rect.y + rect.height,
    ],
  ];
  for (const [border, x1, y1, x2, y2] of sides) {
    const kind = borderStyleOf(border);
    if (!kind) continue;
    ctx.strokeStyle = borderColorOf(border, '#000000');
    ctx.lineWidth = Math.max(1, borderWidth(kind) * scale);
    const dash = DASH_PATTERNS[kind];
    ctx.setLineDash(dash ? dash.map((v) => v * scale) : []);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}
