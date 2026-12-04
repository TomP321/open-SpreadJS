import { Button } from 'antd';
import type { FC } from 'react';
import { DesignerIcon } from '../icons.tsx';

interface BigActionProps {
  icon: string;
  label: string;
  onClick: () => void;
}

export const BigAction: FC<BigActionProps> = ({ icon, label, onClick }) => (
  <Button size="large" icon={<DesignerIcon className={icon} size={24} />} onClick={onClick}>
    {label}
  </Button>
);
