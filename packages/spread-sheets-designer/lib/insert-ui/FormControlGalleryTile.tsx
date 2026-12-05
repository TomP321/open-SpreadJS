import type { FC } from 'react';
import type { formControls } from '../commands/insert.ts';
import { localizedText } from '../resolve.ts';
import { useDesigner } from '../store.ts';
import { GalleryTile } from './GalleryTile.tsx';
import { formControlPainter } from './form-control-painter.ts';

interface FormControlGalleryTileProps {
  control: (typeof formControls)[number];
}

export const FormControlGalleryTile: FC<FormControlGalleryTileProps> = ({
  control,
}) => {
  const d = useDesigner();
  const handleInsert = (): void => {
    d.drawTool = { kind: 'formControl', controlId: control.id };
    d.openMenu = null;
    d.invalidate();
  };
  return (
    <GalleryTile
      label={localizedText(d.resources, control.label, 'ribbon.galleries')}
      thumbnail={{ paint: formControlPainter(control.objectType), size: 20 }}
      onClick={handleInsert}
    />
  );
};
