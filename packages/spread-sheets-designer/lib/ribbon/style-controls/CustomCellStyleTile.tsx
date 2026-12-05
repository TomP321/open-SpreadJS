import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { localizedText } from '../../resolve.ts';
import type { customCellStyles } from '../../commands/actions.ts';
import { CellStyleTile } from './CellStyleTile.tsx';
import { CellStylePreview } from './CellStylePreview.tsx';

interface CustomCellStyleTileProps {
  style: ReturnType<typeof customCellStyles>[number];
}

export const CustomCellStyleTile: FC<CustomCellStyleTileProps> = ({
  style,
}) => {
  const designer = useDesigner();
  return (
    <CellStyleTile
      label={localizedText(designer.resources, style.name, 'ribbon.cellStyles')}
      value={style.name}
    >
      <CellStylePreview
        text={style.name}
        preview={{
          background: style.backColor ?? '#ffffff',
          color: style.foreColor ?? '#000000',
          font: style.font,
        }}
      />
    </CellStyleTile>
  );
};
