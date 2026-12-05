import { Button } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC, ReactNode } from 'react';
import { useDesigner } from '../../store.ts';

interface CellStyleTileProps {
  label: string;
  value: string;
  /** Cell-type tiles are framed and spaced out; style tiles sit edge to edge. */
  cellType?: boolean;
  children: ReactNode;
}

export const CellStyleTile: FC<CellStyleTileProps> = ({
  label,
  value,
  cellType = false,
  children,
}) => {
  const designer = useDesigner();
  return (
    <Tooltip title={label} zIndex={10002}>
      <Button
        variant="text"
        color="default"
        role="menuitem"
        aria-label={label}
        title={label}
        data-value={value}
        className={
          cellType
            ? 'os-gallery-style-tile os-gallery-celltype-tile gc-designer-cell-style-tile'
            : 'os-gallery-style-tile gc-designer-cell-style-tile'
        }
        onClick={() => {
          designer.executeCommand(
            'cellStylesListContent',
            'cellStylesListContent',
            value,
          );
          designer.openMenu = null;
          designer.invalidate();
        }}
      >
        {children}
      </Button>
    </Tooltip>
  );
};
