import { Flex } from 'antd';
import type { FC } from 'react';
import { quickLayoutPresets } from '../../contextual-actions.ts';
import { useDesigner } from '../../store.ts';
import { quickLayoutTooltips } from './chart-design-labels.ts';
import { ChartGalleryTile } from './ChartGalleryTile.tsx';
import { QuickLayoutThumb } from './QuickLayoutThumb.tsx';

export const QuickLayoutGallery: FC = () => {
  const designer = useDesigner();
  const handlePick = (value: number): void => {
    designer.executeCommand('quickLayout', 'quickLayoutListContent', value);
    designer.openMenu = null;
    designer.invalidate();
  };
  return (
    <Flex wrap="wrap">
      {quickLayoutPresets.map((preset, index) => (
        <ChartGalleryTile
          key={index}
          role="option"
          label={`Layout${index + 1}`}
          hint={quickLayoutTooltips[index]}
          data-command="ribbon.quickLayoutListContent"
          data-value={`layout${index + 1}`}
          onClick={() => handlePick(index + 1)}
        >
          <QuickLayoutThumb preset={preset} />
        </ChartGalleryTile>
      ))}
    </Flex>
  );
};
