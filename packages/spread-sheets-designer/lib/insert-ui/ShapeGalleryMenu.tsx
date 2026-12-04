import { Flex } from 'antd';
import type { FC } from 'react';
import { shapeGalleryGroups, shapeGalleryIconSize } from '../commands/insert.ts';
import { shapeGalleryLabels } from '../commands/insert-shape-names.ts';
import { resource } from '../app-helpers.ts';
import { useDesigner } from '../store.ts';
import { GalleryGroup } from './GalleryGroup.tsx';
import { GalleryTile } from './GalleryTile.tsx';
import { shapePainter } from './shape-painter.ts';

export const ShapeGalleryMenu: FC = () => {
  const d = useDesigner();
  const handleInsert = (id: string): void => {
    d.drawTool = { kind: 'shape', galleryId: id };
    d.openMenu = null;
    d.invalidate();
  };
  return (
    <Flex vertical gap="middle" role="menu" aria-label={resource(d, '${res.ribbon.commands.insertShapeText}') || 'Shapes'}>
      {shapeGalleryGroups.map((group) => (
        <GalleryGroup key={group.title} title={resource(d, group.title)}>
          {group.items.map((item) => (
            <GalleryTile key={item.id} label={resource(d, shapeGalleryLabels[item.id] ?? item.id) || item.id}
              thumbnail={{ paint: shapePainter(item.id, item.preset, { start: item.startArrow, end: item.endArrow }), size: shapeGalleryIconSize(group.title) }}
              onClick={() => handleInsert(item.id)} />
          ))}
        </GalleryGroup>
      ))}
    </Flex>
  );
};
