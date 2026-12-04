import { Flex } from 'antd';
import type { FC } from 'react';
import { formControls } from '../commands/insert.ts';
import { localizedText } from '../resolve.ts';
import { useDesigner } from '../store.ts';
import { useFormatShapeText } from './format-shape-text.ts';
import { GalleryGroup } from './GalleryGroup.tsx';
import { GalleryTile } from './GalleryTile.tsx';
import { formControlPainter } from './form-control-painter.ts';

export const FormControlGalleryMenu: FC = () => {
  const d = useDesigner();
  const text = useFormatShapeText();
  const title = text('formControls', 'Form Controls');
  const handleInsert = (controlId: string): void => {
    d.drawTool = { kind: 'formControl', controlId };
    d.openMenu = null;
    d.invalidate();
  };
  return (
    <Flex vertical role="menu" aria-label={title}>
      <GalleryGroup title={title}>
        {formControls.map((control) => (
          <GalleryTile key={control.id} label={localizedText(d.resources, control.label, 'ribbon.galleries')}
            thumbnail={{ paint: formControlPainter(control.objectType), size: 20 }}
            onClick={() => handleInsert(control.id)} />
        ))}
      </GalleryGroup>
    </Flex>
  );
};
