import type { FC } from 'react';
import { paletteStripColors } from '../../contextual-actions.ts';
import { useDesigner } from '../../store.ts';
import { ChartGalleryTile } from './ChartGalleryTile.tsx';

export interface ColorPaletteRowProps {
  paletteKey: string;
  label: string;
}

export const ColorPaletteRow: FC<ColorPaletteRowProps> = ({
  paletteKey,
  label,
}) => {
  const designer = useDesigner();
  const colors = paletteStripColors(designer, paletteKey);
  return (
    <ChartGalleryTile
      block
      role="menuitem"
      label={label}
      data-command="ribbon.changeColors"
      data-value={paletteKey}
      onClick={() => {
        designer.executeCommand('changeColors', 'changeColors', paletteKey);
        designer.openMenu = null;
        designer.invalidate();
      }}
    >
      <svg
        style={{ maxWidth: '100%', flexShrink: 1 }}
        aria-hidden="true"
        focusable="false"
        width="200"
        height="30"
        viewBox={`0 0 200 ${colors.length}`}
        preserveAspectRatio="none"
      >
        {colors.map((color, index) => (
          <rect
            key={index}
            x={0}
            y={index}
            width={200}
            height={1}
            fill={color}
          />
        ))}
      </svg>
    </ChartGalleryTile>
  );
};
