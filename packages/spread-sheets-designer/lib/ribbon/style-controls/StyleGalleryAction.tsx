import { Button, theme } from 'antd';
import type { FC } from 'react';
import { DesignerIcon } from '../../icons.tsx';
import { useDesigner } from '../../store.ts';

interface StyleGalleryActionProps {
  label: string;
  icon: string;
  action: () => void;
}

export const StyleGalleryAction: FC<StyleGalleryActionProps> = ({ label, icon, action }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  return (
    <Button block variant="text" color="default" role="menuitem" aria-label={label}
      icon={<DesignerIcon className={icon} size={token.fontSizeLG} />}
      styles={{ content: { flex: 1, textAlign: 'start' } }}
      onClick={() => { designer.openMenu = null; designer.invalidate(); action(); }}>
      {label}
    </Button>
  );
};
