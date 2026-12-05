import { Button, theme, type ButtonProps } from 'antd';
import { Tooltip } from '../native-tooltip.tsx';
import type { FC } from 'react';
import { Thumbnail, type ThumbnailProps } from './Thumbnail.tsx';

interface GalleryTileProps extends Omit<
  ButtonProps,
  'icon' | 'size' | 'title'
> {
  label: string;
  thumbnail: ThumbnailProps;
}

export const GalleryTile: FC<GalleryTileProps> = ({
  label,
  thumbnail,
  ...props
}) => {
  const { token } = theme.useToken();
  const tileSize = Math.max(
    token.controlHeightSM,
    thumbnail.size + token.paddingXS,
  );
  return (
    <Tooltip title={label} trigger={['hover', 'focus']} zIndex={10001}>
      <Button
        {...props}
        role="menuitem"
        aria-label={label}
        type="text"
        size="small"
        style={{ width: tileSize, height: tileSize }}
        icon={<Thumbnail {...thumbnail} />}
      />
    </Tooltip>
  );
};
