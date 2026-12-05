import { Button } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';

export const RibbonFileButton: FC = () => {
  const designer = useDesigner();
  const text = resource(designer, '${res.ribbon.home.file}') || 'File';
  return (
    <Button
      type="text"
      className="gc-designer-fileMenuButton"
      data-command="fileMenuButton"
      aria-label={text}
      onClick={() => {
        designer.fileMenuOpen = true;
        designer.openMenu = null;
        designer.invalidate();
      }}
    >
      {text}
    </Button>
  );
};
