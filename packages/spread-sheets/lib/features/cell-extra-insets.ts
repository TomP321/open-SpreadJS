export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export interface CellBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Parse a CSS-style shorthand ("7", "7 6", "7 6 4 5", with optional px units). */
export function parseInsets(value: unknown): Insets | undefined {
  if (value == null || value === '') return undefined;
  const tokens =
    typeof value === 'number' ? [value] : String(value).trim().split(/\s+/);
  const nums = tokens.map((token) =>
    parseFloat(String(token).replace(/px$/i, '')),
  );
  if (!nums.length || nums.some((n) => !Number.isFinite(n))) return undefined;
  const [top = 0, right = top, bottom = top, left = right] = nums;
  return { top, right, bottom, left };
}

/** Inset a painted rect by the given padding (already-zoom-scaled in, scaled here). */
export function applyInsets(
  rect: CellBox,
  insets: Insets | undefined,
  zoom: number,
): CellBox {
  if (!insets) return rect;
  return {
    x: rect.x + insets.left * zoom,
    y: rect.y + insets.top * zoom,
    width: Math.max(0, rect.width - (insets.left + insets.right) * zoom),
    height: Math.max(0, rect.height - (insets.top + insets.bottom) * zoom),
  };
}
