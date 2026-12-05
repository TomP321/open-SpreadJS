import { asRecord } from '../object-access.ts';
import { parseInsets, type CellBox } from './cell-extra-insets.ts';
import { enumValue } from './cell-extra-enum.ts';
import { measure } from './cell-extra-measure.ts';

/** Draw the watermark/cell-label text of a style inside `rect`. */
export function drawWatermark(
  ctx: CanvasRenderingContext2D,
  style: Record<string, unknown>,
  rect: CellBox,
  zoom: number,
  hasValue: boolean,
  font: string,
): void {
  const content = style.watermark;
  if (typeof content !== 'string' || !content) return;
  const label = asRecord(style.labelOptions ?? {});
  const visibility = enumValue(
    label.visibility,
    ['visible', 'hidden', 'auto'],
    2,
    { visible: 0, hidden: 1, auto: 2 },
  );
  if (visibility === 1) return;
  if (visibility === 2 && hasValue) return;
  const hasLabel = Object.keys(label).length > 0;
  const alignment = enumValue(
    label.alignment,
    [
      'topLeft',
      'topCenter',
      'topRight',
      'bottomLeft',
      'bottomCenter',
      'bottomRight',
    ],
    0,
    {
      topLeft: 0,
      topCenter: 1,
      topRight: 2,
      bottomLeft: 3,
      bottomCenter: 4,
      bottomRight: 5,
    },
  );
  const margin = parseInsets(label.margin) ?? {
    top: 2,
    right: 2,
    bottom: 2,
    left: 2,
  };
  let labelFont = font;
  if (hasLabel && typeof label.font === 'string' && label.font) {
    // Convert CSS-style font shorthand ("normal normal 11pt Calibri") to canvas px units.
    const size = label.font.match(/([\d.]+)pt/);
    if (size)
      labelFont = label.font.replace(
        /([\d.]+)pt/,
        `${Number(size[1]) * (4 / 3) * zoom}px`,
      );
    else if (!/px|em|%/.test(label.font))
      labelFont = `${14.6667 * zoom}px ${label.font.split(' ').slice(-1)[0]}`;
    else labelFont = label.font;
  }
  const color = hasLabel ? String(label.foreColor ?? '#808080') : '#808080';
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.width, rect.height);
  ctx.clip();
  ctx.font = labelFont;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  const textWidth = measure(content, labelFont);
  const column = alignment % 3;
  const row = alignment < 3 ? 0 : 1;
  let x: number;
  if (column === 0) x = rect.x + margin.left * zoom;
  else if (column === 1) x = rect.x + (rect.width - textWidth) / 2;
  else x = rect.x + rect.width - textWidth - margin.right * zoom;
  const size = Number(labelFont.match(/([\d.]+)px/)?.[1] ?? 14);
  const y =
    row === 0
      ? rect.y + margin.top * zoom
      : rect.y + rect.height - size - margin.bottom * zoom;
  ctx.fillText(content, x, y);
  ctx.restore();
}
