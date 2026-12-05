import type { FC } from 'react';
import { ShapeStyleTile } from '../gallery-controls/ShapeStyleTile.tsx';
import { SHAPE_STYLE_TILES } from '../gallery-controls/shape-style-presets.ts';
import { resource } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';

/** The whole quick-style gallery opened by the "show all" button: a "Theme Styles" title over 3 rows of 7 tiles. */
export const ShapeStylesMoreMenu: FC = () => {
  const designer = useDesigner();
  const title =
    resource(designer, '${res.ribbon.menus.themeStyles}') || 'Theme Styles';
  return (
    <div className="gc-shape-styles-popup" role="group" aria-label={title}>
      <div className="gc-designer-list-group-title">{title}</div>
      <div className="gc-shape-styles-popup-list">
        {SHAPE_STYLE_TILES.map((tile, index) => (
          <ShapeStyleTile
            key={tile.command}
            tile={tile}
            commandAttribute={index < 7}
          />
        ))}
      </div>
    </div>
  );
};
