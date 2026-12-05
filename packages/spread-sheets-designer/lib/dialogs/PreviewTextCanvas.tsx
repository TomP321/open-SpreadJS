import React, { type FC } from 'react';

/**
 * The trial draws the preview's "Text" sample on a <canvas>, so Chromium rasterizes it with
 * grayscale AA; SVG/HTML text would use LCD subpixel AA and diff against it everywhere. This
 * overlay canvas (own code, pointer-events none) reproduces the trial's ink at the same position
 * (15px Times, baseline centered in the 160x70 preview).
 */
export const PreviewTextCanvas: FC = () => {
  const paintPreview = React.useCallback((canvas: HTMLCanvasElement | null) => {
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 160, 70);
    ctx.font = '15px Calibri, "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Text', 77, 39);
  }, []);
  return (
    <canvas
      ref={paintPreview}
      className="gc-bd-preview-text"
      width={160}
      height={70}
      aria-hidden="true"
    />
  );
};
