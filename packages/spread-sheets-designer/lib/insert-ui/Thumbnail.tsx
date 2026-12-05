import { type FC } from 'react';

export interface ThumbnailProps {
  paint: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  size: number;
}

/** The thumbnail is original canvas artwork, independent of the surrounding button. */
export const Thumbnail: FC<ThumbnailProps> = ({ paint, size }) => (
  <canvas
    aria-hidden="true"
    className="gc-designer-thumb"
    style={{ width: size, height: size }}
    ref={(canvas) => {
      if (!canvas) return;
      const dpr = window.devicePixelRatio ?? 1;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      paint(ctx, size, size);
    }}
  />
);
