import { Button, Tooltip, theme } from 'antd';
import type { FC, ReactNode } from 'react';
import { useDesigner } from '../../store.ts';

interface CellStyleTileProps {
  label: string;
  value: string;
  children: ReactNode;
}

export const CellStyleTile: FC<CellStyleTileProps> = ({ label, value, children }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  return (
    <Tooltip title={label} zIndex={10002}>
      <Button variant="text" color="default" role="menuitem" aria-label={label}
        title={label} data-value={value}
        style={{ width: token.controlHeight * 3, maxWidth: '100%', height: 'auto',
          minHeight: token.controlHeight, padding: token.paddingXXS }}
        onClick={() => {
          designer.executeCommand('cellStylesListContent', 'cellStylesListContent', value);
          designer.openMenu = null;
          designer.invalidate();
        }}>
        {children}
      </Button>
    </Tooltip>
  );
};
