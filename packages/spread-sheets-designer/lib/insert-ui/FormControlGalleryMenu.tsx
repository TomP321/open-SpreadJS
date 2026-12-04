import { Flex } from 'antd';
import type { FC } from 'react';
import { formControls } from '../commands/insert.ts';
import { useFormatShapeText } from './format-shape-text.ts';
import { GalleryGroup } from './GalleryGroup.tsx';
import { FormControlGalleryTile } from './FormControlGalleryTile.tsx';

export const FormControlGalleryMenu: FC = () => {
  const text = useFormatShapeText();
  const title = text('formControls', 'Form Controls');
  return (
    <Flex vertical role="menu" aria-label={title}>
      <GalleryGroup title={title}>
        {formControls.map((control) => (
          <FormControlGalleryTile key={control.id} control={control} />
        ))}
      </GalleryGroup>
    </Flex>
  );
};
