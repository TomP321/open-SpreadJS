import type { FC } from 'react';
import type { sparklineGroups } from '../commands/insert.ts';
import { resource } from '../app-helpers.ts';
import { useDesigner } from '../store.ts';
import { GalleryTile } from './GalleryTile.tsx';
import { sparklinePainter } from './sparkline-painter.ts';
import { sparklineKinds } from './sparkline-kinds.ts';

interface SparklineGalleryTileProps {
  item: (typeof sparklineGroups)[number]['items'][number];
}

export const SparklineGalleryTile: FC<SparklineGalleryTileProps> = ({
  item,
}) => {
  const d = useDesigner();
  const handleInsert = (): void => {
    d.openMenu = null;
    d.executeCommand(item.command);
  };
  return (
    <GalleryTile
      label={resource(d, item.title) || item.command}
      thumbnail={{
        paint: sparklinePainter(sparklineKinds[item.command] ?? 'line'),
        size: 50,
      }}
      onClick={handleInsert}
    />
  );
};
