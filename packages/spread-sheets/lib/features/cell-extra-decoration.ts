import { asRecord } from '../object-access.ts';
import { cachedImage } from './image-cache.ts';
import type { CellBox } from './cell-extra-insets.ts';
import { enumValue } from './cell-extra-enum.ts';

const ICON_POSITIONS = [
  'left',
  'right',
  'leftOfText',
  'rightOfText',
  'outsideLeft',
  'outsideRight',
];

/** Draw `decoration` (corner fold + icons) over a cell rect. */
export function drawDecoration(
  ctx: CanvasRenderingContext2D,
  style: Record<string, unknown>,
  rect: CellBox,
  zoom: number,
  onImage: () => void,
): void {
  const decoration = asRecord(style.decoration);
  if (!decoration || typeof decoration !== 'object') return;
  const fold = asRecord(decoration.cornerFold);
  if (fold) {
    const size = Number(fold.size ?? 0) * zoom;
    const position = enumValue(
      fold.position,
      ['leftTop', 'rightTop', 'leftBottom', 'rightBottom'],
      1,
      { leftTop: 1, rightTop: 2, leftBottom: 4, rightBottom: 8 },
    );
    if (size > 0) {
      const color = fold.color ? String(fold.color) : '#cccccc';
      const corners: [
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ][] = [
        [1, rect.x, rect.y, rect.x + size, rect.y, rect.x, rect.y + size],
        [
          2,
          rect.x + rect.width,
          rect.y,
          rect.x + rect.width - size,
          rect.y,
          rect.x + rect.width,
          rect.y + size,
        ],
        [
          4,
          rect.x,
          rect.y + rect.height,
          rect.x + size,
          rect.y + rect.height,
          rect.x,
          rect.y + rect.height - size,
        ],
        [
          8,
          rect.x + rect.width,
          rect.y + rect.height,
          rect.x + rect.width - size,
          rect.y + rect.height,
          rect.x + rect.width,
          rect.y + rect.height - size,
        ],
      ];
      for (const [bit, ax, ay, bx, by, cx2, cy2] of corners) {
        if (!(position & bit)) continue;
        ctx.save();
        ctx.beginPath();
        ctx.rect(rect.x, rect.y, rect.width, rect.height);
        ctx.clip();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(cx2, cy2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.lineWidth = Math.max(1, zoom);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  const icons = decoration.icons;
  if (Array.isArray(icons)) {
    for (const raw of icons) {
      const icon = asRecord(raw ?? {});
      const src = String(icon.src ?? '');
      if (!src) continue;
      const image = cachedImage(src, onImage);
      if (!image || !image.complete || !image.naturalWidth) continue;
      const width = Number(icon.width ?? 16) * zoom || 16 * zoom;
      const height = Number(icon.height ?? 16) * zoom || 16 * zoom;
      const position = enumValue(
        icon.position,
        ICON_POSITIONS,
        1,
        Object.fromEntries(ICON_POSITIONS.map((name, i) => [name, i])),
      );
      const left = position === 0 || position === 2 || position === 4;
      const outside = position === 4 || position === 5;
      let x: number;
      if (left) x = outside ? rect.x - width : rect.x;
      else x = rect.x + rect.width - width;
      const y = rect.y + (rect.height - height) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x - width, rect.y, rect.width + width * 2, rect.height);
      ctx.clip();
      ctx.drawImage(image, x, y, width, height);
      ctx.restore();
    }
  }
}
