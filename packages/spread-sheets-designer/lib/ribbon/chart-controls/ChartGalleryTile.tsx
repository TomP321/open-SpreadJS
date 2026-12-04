import { Button, Tooltip, theme } from 'antd';
import type { ButtonProps } from 'antd';
import type { FC } from 'react';

export interface ChartGalleryTileProps extends ButtonProps {
  label: string;
  hint?: string;
}

/** Interactive wrapper for chart artwork; the artwork itself is not a control. */
export const ChartGalleryTile: FC<ChartGalleryTileProps> = ({ label, hint = label, children, ...props }) => {
  const { token } = theme.useToken();
  return (
    <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{hint}</span>} trigger={['hover', 'focus']} zIndex={10001}>
      <Button size="small" type="text" aria-label={label} title={hint}
        style={{ height: 'auto', maxWidth: '100%', padding: token.paddingXXS }} {...props}>
        {children}
      </Button>
    </Tooltip>
  );
};
