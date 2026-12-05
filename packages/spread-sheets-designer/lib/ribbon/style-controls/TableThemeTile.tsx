import { Button } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import {
  TablePreview,
  type PreviewTheme,
} from '../../dialogs/TableStyleDialogs.tsx';
import { TableThemePreview } from './TableThemePreview.tsx';

interface TableThemeTileProps {
  name: string;
  preview?: PreviewTheme;
}

export const TableThemeTile: FC<TableThemeTileProps> = ({ name, preview }) => {
  const designer = useDesigner();
  const label = preview ? name : name.charAt(0).toUpperCase() + name.slice(1);
  return (
    <Tooltip title={label} zIndex={10002}>
      <Button
        variant="text"
        color="default"
        role="menuitemradio"
        aria-checked={false}
        title={label}
        aria-label={label}
        data-value={name}
        className="os-gallery-tile"
        onClick={() => {
          designer.executeCommand(
            'formatTableListContent',
            'formatTableListContent',
            name,
          );
          designer.openMenu = null;
          designer.invalidate();
        }}
      >
        {preview ? (
          <TablePreview theme={preview} width={59} height={44} />
        ) : (
          <TableThemePreview name={name} />
        )}
      </Button>
    </Tooltip>
  );
};
