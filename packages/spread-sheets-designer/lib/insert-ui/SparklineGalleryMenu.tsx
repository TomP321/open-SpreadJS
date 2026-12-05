import { Flex } from 'antd';
import type { FC } from 'react';
import { sparklineGroups } from '../commands/insert.ts';
import { resource } from '../app-helpers.ts';
import { useDesigner } from '../store.ts';
import { GalleryGroup } from './GalleryGroup.tsx';
import { SparklineGalleryTile } from './SparklineGalleryTile.tsx';

export const SparklineGalleryMenu: FC = () => {
  const d = useDesigner();
  return (
    <Flex
      vertical
      gap="middle"
      role="menu"
      aria-label={
        resource(d, '${res.ribbon.commands.sparklineGalleryText}') ||
        'Sparklines'
      }
    >
      {sparklineGroups.map((group) => (
        <GalleryGroup key={group.title} title={resource(d, group.title)}>
          {group.items.map((item) => (
            <SparklineGalleryTile key={item.command} item={item} />
          ))}
        </GalleryGroup>
      ))}
    </Flex>
  );
};
