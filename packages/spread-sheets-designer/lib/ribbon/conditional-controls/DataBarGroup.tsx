import type { FC } from 'react';
import { ConditionalGalleryGroup } from './ConditionalGalleryGroup.tsx';
import { ConditionalRuleButton } from './ConditionalRuleButton.tsx';
import { DataBarPreview } from './DataBarPreview.tsx';
import { dataBarColors } from './conditional-gallery-data.ts';

interface DataBarGroupProps {
  title: string;
  kind: 'gradientFill' | 'solidFill';
}

export const DataBarGroup: FC<DataBarGroupProps> = ({ title, kind }) => (
  <ConditionalGalleryGroup
    title={title}
    columns={3}
    previewWidth={24}
    minWidth={116}
  >
    {dataBarColors.map(([label, solid, grad]) => (
      <ConditionalRuleButton
        key={label}
        label={`${label} Data Bar`}
        command={`${kind}${label.replace(/ /g, '')}DataBar`}
        preview={
          <DataBarPreview label={label} solid={solid} grad={grad} kind={kind} />
        }
      />
    ))}
  </ConditionalGalleryGroup>
);
