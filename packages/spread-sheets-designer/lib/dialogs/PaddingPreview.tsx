import React, { type FC } from 'react';
import { T } from './t.ts';

/** TASK 146 (format-cells tab "Padding"): the trial previews with a canvas — the words are painted,
 *  no DOM text. Ours paints the same with a <canvas> 2D painter (our own drawing). */
interface PaddingPreviewProps {
  font: string;
  alignment: number;
  labelText: string;
  visibility: number;
  color: string;
}

export const PaddingPreview: FC<PaddingPreviewProps> = ({
  font,
  alignment,
  labelText,
  visibility,
  color,
}) => {
  const paintPreview = React.useCallback(
    (cv: HTMLCanvasElement | null) => {
      if (!cv) return;
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#242424';
      ctx.font = '13px Calibri, "Segoe UI", Arial, sans-serif';
      ctx.fillText(T('content', 'Content'), 1, 14);
      if (visibility !== 1 && labelText !== '') {
        ctx.font = font;
        ctx.fillStyle = color;
        const w = ctx.measureText(labelText).width;
        let x = cv.width - w - 6;
        if (alignment % 3 === 0) x = 6;
        else if (alignment % 3 === 1) x = (cv.width - w) / 2;
        const y = alignment < 3 ? 28 : cv.height - 8;
        ctx.fillText(labelText, x, y);
      }
    },
    [font, alignment, labelText, visibility, color],
  );
  return (
    <canvas
      ref={paintPreview}
      className="gc-format-padding-preview-canvas"
      width={268}
      height={158}
    />
  );
};
