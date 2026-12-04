import { Button, theme } from 'antd';
import type { FC } from 'react';
import { DesignerIcon } from '../icons.tsx';

interface BigActionProps {
  icon: string;
  label: string;
  onClick: () => void;
}

export const BigAction: FC<BigActionProps> = ({ icon, label, onClick }) => {
  const { token } = theme.useToken();
  return (
    <Button size="large" icon={<DesignerIcon className={icon} size={token.controlHeightSM} />} onClick={onClick}>
      {label}
    </Button>
  );
};
