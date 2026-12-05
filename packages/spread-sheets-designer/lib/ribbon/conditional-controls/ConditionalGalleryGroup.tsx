import { Flex, Typography } from 'antd';
import type { FC, ReactNode } from 'react';

interface ConditionalGalleryGroupProps {
  title: string;
  columns: number;
  previewWidth: number;
  /** Width of the group box; the reference sizes each gallery to its own content. */
  minWidth: number;
  children: ReactNode;
}

/** Tile box around a preview: 3px at the sides (3px + 7px for the small 24px previews, 2px for the wide ones). */
const TILE_PAD_X = (previewWidth: number): number =>
  previewWidth > 50 ? 2 : 3;

export const ConditionalGalleryGroup: FC<ConditionalGalleryGroupProps> = ({
  title,
  columns,
  previewWidth,
  minWidth,
  children,
}) => {
  const tileWidth = previewWidth + 2 * TILE_PAD_X(previewWidth);
  return (
    <Flex
      vertical
      role="group"
      aria-label={title}
      className="os-cf-group"
      style={{ minWidth }}
    >
      <Typography.Text strong className="os-cf-group-title">
        {title}
      </Typography.Text>
      <Flex
        wrap
        className={
          previewWidth > 50 ? 'os-cf-tiles os-cf-tiles-wide' : 'os-cf-tiles'
        }
        style={{ width: tileWidth * columns, maxWidth: '100%' }}
      >
        {children}
      </Flex>
    </Flex>
  );
};
