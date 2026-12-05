import type { CellBox } from './cell-extra-insets.ts';
import type { ResolvedButton } from './cell-extra-buttons.ts';
import { measure } from './cell-extra-measure.ts';

export interface ButtonRect extends CellBox {
  button: ResolvedButton;
  side: 'left' | 'right';
}

/**
 * Lay out the visible buttons of a cell inside `rect` (already inset by cellPadding).
 * Left-side buttons stack from the left edge, right-side buttons from the right edge,
 * each occupying the full cell height; text flows between the two bands.
 */
export function layoutButtons(
  buttons: ResolvedButton[],
  rect: CellBox,
  font: string,
  zoom: number,
): ButtonRect[] {
  const laid: ButtonRect[] = [];
  let leftCursor = rect.x;
  let rightCursor = rect.x + rect.width;
  for (const button of buttons) {
    const side =
      button.position === 0 || button.position === 2 ? 'left' : 'right';
    const gap = 2 * zoom;
    let image = 0;
    if (button.imageType !== 0)
      image = button.imageType === 1 ? button.imageWidth * zoom : 16 * zoom;
    const caption = button.caption ? measure(button.caption, font) : 0;
    const auto =
      image && caption
        ? image + 4 * zoom + caption
        : image || caption || 16 * zoom;
    const width =
      (button.width ?? auto) * zoom + (button.useButtonStyle ? 4 * zoom : 0);
    if (side === 'left') {
      laid.push({
        x: leftCursor,
        y: rect.y,
        width: Math.max(1, width),
        height: rect.height,
        button,
        side,
      });
      leftCursor += width + gap;
    } else {
      rightCursor -= width;
      laid.push({
        x: rightCursor,
        y: rect.y,
        width: Math.max(1, width),
        height: rect.height,
        button,
        side,
      });
    }
  }
  return laid;
}

/** Combined left/right band widths so text can avoid the buttons. */
export function buttonBands(laid: ButtonRect[]): {
  left: number;
  right: number;
} {
  let left = 0,
    right = 0;
  for (const item of laid) {
    if (item.side === 'left') left += item.width + 2;
    else right += item.width + 2;
  }
  return { left, right };
}

/** Which button (if any) covers the point (x, y) in cell coordinates. */
export function hitButton(
  laid: ButtonRect[],
  x: number,
  y: number,
): ButtonRect | undefined {
  return laid.find(
    (item) =>
      x >= item.x &&
      x < item.x + item.width &&
      y >= item.y &&
      y < item.y + item.height,
  );
}
