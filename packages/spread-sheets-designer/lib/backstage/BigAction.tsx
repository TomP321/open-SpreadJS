import { Button, theme } from 'antd';
import type { FC } from 'react';
import { DesignerIcon } from '../icons.tsx';

interface BigActionProps {
  icon: string;
  label: string;
  onClick: () => void;
  className?: string;
}

/** A square action: the page's icon over its caption (122px by default). */
export const BigAction: FC<BigActionProps> = ({
  icon,
  label,
  onClick,
  className,
}) => {
  // The icon follows the consumer's control height; the default look pins its drawn size in CSS.
  const { token } = theme.useToken();
  return (
    <Button
      className={`gc-designer-backstage-big-action${className ? ` ${className}` : ''}`}
      icon={<DesignerIcon className={icon} size={token.controlHeightSM} />}
      onClick={onClick}
    >
      {label}
    </Button>
  );
};
