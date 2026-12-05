import { Flex } from 'antd';
import type { FC } from 'react';
import { shapeGalleryGroups } from '../commands/insert.ts';
import { resource } from '../app-helpers.ts';
import { useDesigner } from '../store.ts';
import { GalleryGroup } from './GalleryGroup.tsx';
import { ShapeGalleryTile } from './ShapeGalleryTile.tsx';

export const ShapeGalleryMenu: FC = () => {
  const d = useDesigner();
  return (
    <Flex
      vertical
      gap="middle"
      role="menu"
      aria-label={
        resource(d, '${res.ribbon.commands.insertShapeText}') || 'Shapes'
      }
    >
      {shapeGalleryGroups.map((group) => (
        <GalleryGroup key={group.title} title={resource(d, group.title)}>
          {group.items.map((item) => (
            <ShapeGalleryTile
              key={item.id}
              item={item}
              groupTitle={group.title}
            />
          ))}
        </GalleryGroup>
      ))}
    </Flex>
  );
};
