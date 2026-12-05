import { type FC, useCallback } from 'react';
import type { PreviewTheme } from './table-preview-paint.ts';
import { drawTablePreview } from './draw-table-preview.ts';

/** A preview canvas that redraws whenever the theme (or selection) changes. */
export interface TablePreviewProps {
  theme: PreviewTheme;
  selected?: string;
  width: number;
  height: number;
  className?: string;
}

export const TablePreview: FC<TablePreviewProps> = ({
  theme,
  selected,
  width,
  height,
  className,
}) => {
  const paintPreview = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (canvas) drawTablePreview(canvas, width, height, theme, selected);
    },
    [width, height, theme, selected],
  );
  return <canvas ref={paintPreview} className={className} aria-hidden="true" />;
};
