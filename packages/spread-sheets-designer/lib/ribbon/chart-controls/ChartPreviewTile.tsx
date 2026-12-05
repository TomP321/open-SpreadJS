import type { FC } from 'react';
import { commandOf, resource } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';
import { chartPreviewGlyph } from './chart-preview-glyphs.tsx';
import { ChartGalleryTile } from './ChartGalleryTile.tsx';

export interface ChartPreviewTileProps {
  name: string;
}

export const ChartPreviewTile: FC<ChartPreviewTileProps> = ({ name }) => {
  const designer = useDesigner();
  const title =
    resource(designer, `\${res.ribbon.insert.chartTypes.${name}}`) ||
    resource(designer, commandOf(designer, name)?.title ?? '') ||
    name;
  return (
    <ChartGalleryTile
      role="menuitem"
      label={title}
      data-command={`ribbon.${name}`}
      onClick={(event) => {
        event.stopPropagation();
        designer.executeCommand(name, name);
        designer.openMenu = null;
        designer.invalidate();
      }}
    >
      <svg
        style={{ maxWidth: '100%', flexShrink: 1 }}
        width={50}
        height={50}
        viewBox="0 0 32 32"
        fill="none"
        stroke="none"
        aria-hidden="true"
        focusable="false"
        shapeRendering="geometricPrecision"
        data-icon={`chart-preview-${name}`}
      >
        {chartPreviewGlyph(name)}
      </svg>
    </ChartGalleryTile>
  );
};
