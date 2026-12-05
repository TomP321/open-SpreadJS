import { cachedImage } from './image-cache.ts';
import type { ButtonRect } from './cell-extra-button-layout.ts';
import { drawButtonGlyph } from './cell-extra-button-glyph.ts';
import { measure } from './cell-extra-measure.ts';

/** Paint one laid-out cell button (background, border, image, caption). */
export function drawButton(
  ctx: CanvasRenderingContext2D,
  item: ButtonRect,
  font: string,
  zoom: number,
  hover: boolean,
): void {
  const button = item.button;
  const { x, y, width, height } = item;
  ctx.save();
  if (button.useButtonStyle) {
    const fill =
      hover && button.hoverBackColor
        ? button.hoverBackColor
        : (button.backColor ?? '#f5f6f7');
    ctx.fillStyle = fill;
    const radius = 2 * zoom;
    ctx.beginPath();
    ctx.roundRect(
      x + zoom,
      y + zoom,
      Math.max(1, width - 2 * zoom),
      Math.max(1, height - 2 * zoom),
      radius,
    );
    ctx.fill();
    ctx.strokeStyle =
      hover && button.hoverBackColor ? button.hoverBackColor : '#c8ccd0';
    ctx.lineWidth = zoom;
    ctx.stroke();
  } else if (hover) {
    // TASK 133 (cell-button hover probe): the trial fills the hovered button with plain grey
    // (#d3d3d3 measured), not the bluish #e5e7ea we had.
    ctx.fillStyle = button.hoverBackColor ?? button.backColor ?? '#d3d3d3';
    ctx.fillRect(x, y, width, height);
  } else if (button.backColor) {
    ctx.fillStyle = button.backColor;
    ctx.fillRect(x, y, width, height);
  }
  ctx.globalAlpha = button.enabled ? 1 : 0.4;
  ctx.fillStyle = '#595959';
  ctx.strokeStyle = '#595959';
  const cy = y + height / 2;
  let image = 0;
  if (button.imageType !== 0)
    image = button.imageType === 1 ? button.imageWidth * zoom : 16 * zoom;
  const captionWidth = button.caption ? measure(button.caption, font) : 0;
  const total =
    image && captionWidth
      ? image + 4 * zoom + captionWidth
      : image || captionWidth;
  let cursor = x + Math.max(2 * zoom, (width - total) / 2);
  const drawImagePart = (): void => {
    if (!image) return;
    if (button.imageType === 1 && button.imageSrc) {
      const source = cachedImage(button.imageSrc, () => undefined);
      if (source && source.complete && source.naturalWidth)
        ctx.drawImage(
          source,
          cursor,
          cy - (button.imageHeight * zoom) / 2,
          image,
          button.imageHeight * zoom,
        );
      else drawButtonGlyph(ctx, 5, cursor + image / 2, cy, zoom, '#595959');
    } else if (button.imageType !== 1) {
      drawButtonGlyph(
        ctx,
        button.imageType,
        cursor + image / 2,
        cy,
        zoom,
        '#595959',
      );
    }
  };
  const drawCaptionPart = (): void => {
    if (!captionWidth) return;
    ctx.font = font;
    ctx.fillStyle = '#1a1a1a';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(button.caption, cursor, cy + 1 * zoom);
  };
  if (button.captionAlign === 0) {
    drawCaptionPart();
    cursor += captionWidth + (image ? 4 * zoom : 0);
    drawImagePart();
  } else {
    drawImagePart();
    cursor += image + (captionWidth ? 4 * zoom : 0);
    drawCaptionPart();
  }
  ctx.restore();
}
