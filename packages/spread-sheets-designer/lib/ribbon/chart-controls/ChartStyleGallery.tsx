import { Flex } from 'antd';
import type { FC } from 'react';
import { chartStylePresets } from '../../contextual-actions.ts';
import { useDesigner } from '../../store.ts';
import { ChartGalleryTile } from './ChartGalleryTile.tsx';
import { ChartStyleThumb } from './ChartStyleThumb.tsx';

export const ChartStyleGallery: FC = () => {
  const designer = useDesigner();
  const handlePick = (value: number): void => {
    designer.executeCommand('chartStyle', 'chartStyle', value);
    designer.openMenu = null;
    designer.invalidate();
  };
  return (
    <Flex wrap="wrap">
      {chartStylePresets.map((preset, index) => (
        <ChartGalleryTile
          key={index}
          role="option"
          label={`style${index + 1}`}
          data-command="ribbon.chartStyle"
          data-value={`style${index}`}
          onClick={() => handlePick(index + 1)}
        >
          <ChartStyleThumb preset={preset} />
        </ChartGalleryTile>
      ))}
    </Flex>
  );
};
