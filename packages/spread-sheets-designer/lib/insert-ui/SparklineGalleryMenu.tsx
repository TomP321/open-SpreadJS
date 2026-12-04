import { Flex } from 'antd';
import type { FC } from 'react';
import { sparklineGroups } from '../commands/insert.ts';
import { resource } from '../app-helpers.ts';
import { useDesigner } from '../store.ts';
import { GalleryGroup } from './GalleryGroup.tsx';
import { GalleryTile } from './GalleryTile.tsx';
import { sparklinePainter } from './sparkline-painter.ts';
import { sparklineKinds } from './sparkline-kinds.ts';

export const SparklineGalleryMenu: FC = () => {
  const d = useDesigner();
  const handleInsert = (command: string): void => {
    d.openMenu = null;
    d.executeCommand(command);
  };
  return (
    <Flex vertical gap="middle" role="menu" aria-label={resource(d, '${res.ribbon.commands.sparklineGalleryText}') || 'Sparklines'}>
      {sparklineGroups.map((group) => (
        <GalleryGroup key={group.title} title={resource(d, group.title)}>
          {group.items.map((item) => (
            <GalleryTile key={item.command} label={resource(d, item.title) || item.command}
              thumbnail={{ paint: sparklinePainter(sparklineKinds[item.command] ?? 'line'), size: 50 }}
              onClick={() => handleInsert(item.command)} />
          ))}
        </GalleryGroup>
      ))}
    </Flex>
  );
};
