import { Button, theme } from 'antd';
import type { FC, MouseEvent, ReactNode } from 'react';

export interface PivotStyleTileProps {
  value: string;
  display: string;
  builtIn: boolean;
  selected: boolean;
  children: ReactNode;
  onPick: (value: string) => void;
  onContext: (value: string, builtIn: boolean, event: MouseEvent) => void;
}

export const PivotStyleTile: FC<PivotStyleTileProps> = ({
  value,
  display,
  builtIn,
  selected,
  children,
  onPick,
  onContext,
}) => {
  const { token } = theme.useToken();
  return (
    <Button
      size="small"
      color={selected ? 'primary' : 'default'}
      variant={selected ? 'outlined' : 'text'}
      role="menuitemradio"
      aria-checked={selected}
      title={display}
      aria-label={display}
      data-value={value}
      style={{ height: 'auto', padding: token.paddingXXS }}
      onClick={() => onPick(value)}
      onContextMenu={(event) => onContext(value, builtIn, event)}
    >
      {children}
    </Button>
  );
};
