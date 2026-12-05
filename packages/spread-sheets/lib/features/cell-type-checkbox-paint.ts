import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import {
  drawCheckBox,
  drawModernCheckBox,
} from './cell-type-checkbox-glyphs.ts';
import { drawToggle } from './cell-type-toggle-paint.ts';

/** Normal line box of a cell font (matches the renderer's `fontMetrics().height`, which measures
 * a `line-height:normal` span: 19px for the default 11pt Calibri = 14.6667px). */
function fontLineHeight(font: string): number {
  const size = Number((String(font).match(/([\d.]+)px/) ?? [0, 14.6667])[1]);
  return Math.round(size * 1.3);
}

export function paintCheckBox(
  ctx: CanvasRenderingContext2D,
  value: unknown,
  x: number,
  y: number,
  w: number,
  h: number,
  style: Style,
  props: JsonRecord,
): void {
  let state: boolean | null;
  if (value === true || value === false) state = value;
  else state = props.isThreeState ? null : false;
  if (String(props.mode) === 'modern') {
    // Modern box (measured from the reference field list): a black rounded 12x12
    // square with a white check at (x + 11, y + 5) in the 28 px checkbox column.
    const size = Number(props.boxSize) || 12;
    const left = x + Math.round((w - size) / 2) + 3,
      top = y + 5;
    drawModernCheckBox(ctx, left, top, size, state, '#000000', '#ffffff');
    return;
  }
  // Trial box geometry (task 56 `.probe/t56` scans of `boxSize` 12 and 18 in a 30px row): the
  // painted square is `boxSize + 1` pixels (a 12 box spans 107..119, an 18 box 109..127) and it
  // keeps the default 5px inset until the box grows past the default 13px square, after which it
  // moves out by floor((boxSize - 13) / 2).
  const boxSize = Number(props.boxSize) || 12;
  const size = boxSize + 1;
  const inset = 5 + Math.max(0, Math.floor((boxSize - 13) / 2));
  const left = x + inset;
  const top = y + inset;
  let boxWidth = size,
    boxHeight = size;
  if (String(props.mode) === 'toggle') {
    const box = drawToggle(
      ctx,
      left,
      top,
      asRecord(props.toggleOptions) ?? {},
      state === true,
    );
    boxWidth = box.width;
    boxHeight = box.height;
  } else {
    drawCheckBox(
      ctx,
      left,
      top,
      size,
      state,
      '#ffffff',
      String(style.foreColor ?? '#000000'),
    );
  }
  const caption = props.caption ? String(props.caption) : '';
  let stateText: string;
  switch (state) {
    case true:
      stateText = String(props.textTrue ?? '');
      break;
    case false:
      stateText = String(props.textFalse ?? '');
      break;
    default:
      stateText = String(props.textIndeterminate ?? '');
  }
  // Unlike a plain cell, a checkbox never prints its raw boolean value as text.
  const hasStateText =
    Boolean(caption) ||
    String(props.textTrue ?? '') !== '' ||
    String(props.textFalse ?? '') !== '' ||
    String(props.textIndeterminate ?? '') !== '';
  const text = hasStateText
    ? [caption, stateText].filter(Boolean).join(' ')
    : '';
  if (text) {
    ctx.save();
    // The cell type paints inside the cell: the trial clips a caption that runs past the row
    // line (measured task 56: the ink of `Unchecked` under a 12px box stops at row 98 of the
    // cell 70..100).
    ctx.beginPath();
    ctx.rect(x, y, Math.max(0, w - 1), Math.max(0, h - 1));
    ctx.clip();
    ctx.font = canvasFont(style);
    ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
    const line = fontLineHeight(canvasFont(style));
    // `textAlign` puts the caption beside (left/right/inside) or around (top/bottom) the square.
    // The trial hangs the caption 2px of leading below the square plus half the line box
    // (measured: the ink of a caption under a box at 75..87 starts at row 93).
    const align = Number(props.textAlign ?? 2);
    switch (align) {
      case 0:
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillText(text, left, top - 2 - line / 2);
        break;
      case 1:
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillText(text, left, top + boxHeight + 2 + line / 2);
        break;
      case 3:
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'right';
        ctx.fillText(text, left - 3, top + boxHeight / 2 + 1);
        break;
      case 4:
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(text, left + boxWidth / 2, top + boxHeight / 2 + 1);
        break;
      default:
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillText(text, left + boxWidth + 2, top + boxHeight / 2 + 1);
    }
    ctx.restore();
  }
}
