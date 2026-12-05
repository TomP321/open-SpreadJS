import type { FC } from 'react';
import { ShapeStylesMoreSpinner } from '../dropdown-controls/ShapeStylesMoreSpinner.tsx';
import { InlineGalleryFrame } from './InlineGalleryFrame.tsx';
import { ShapeStyleTile } from './ShapeStyleTile.tsx';
import {
  SHAPE_STYLE_ROW_HEIGHT,
  SHAPE_STYLE_TILES,
} from './shape-style-presets.ts';

/** Shape Format > Shape Styles: three rows of seven "Abc" tiles, one row visible at a time. */
export const ShapeStylesGallery: FC = () => (
  <InlineGalleryFrame
    width={430}
    contentHeight={SHAPE_STYLE_ROW_HEIGHT * 3}
    className="gc-shape-styles-gallery"
    showAll={<ShapeStylesMoreSpinner />}
  >
    {SHAPE_STYLE_TILES.map((tile) => (
      <ShapeStyleTile key={tile.command} tile={tile} />
    ))}
  </InlineGalleryFrame>
);
