import type { FC } from 'react';
import {
  shapeGalleryIconSize,
  type ShapeGalleryEntry,
} from '../commands/insert.ts';
import { shapeGalleryLabels } from '../commands/insert-shape-names.ts';
import { resource } from '../app-helpers.ts';
import { useDesigner } from '../store.ts';
import { GalleryTile } from './GalleryTile.tsx';
import { shapePainter } from './shape-painter.ts';

interface ShapeGalleryTileProps {
  item: ShapeGalleryEntry;
  groupTitle: string;
}

export const ShapeGalleryTile: FC<ShapeGalleryTileProps> = ({
  item,
  groupTitle,
}) => {
  const d = useDesigner();
  const handleInsert = (): void => {
    d.drawTool = { kind: 'shape', galleryId: item.id };
    d.openMenu = null;
    d.invalidate();
  };
  return (
    <GalleryTile
      label={resource(d, shapeGalleryLabels[item.id] ?? item.id) || item.id}
      thumbnail={{
        paint: shapePainter(item.id, item.preset, {
          start: item.startArrow,
          end: item.endArrow,
        }),
        size: shapeGalleryIconSize(groupTitle),
      }}
      onClick={handleInsert}
    />
  );
};
