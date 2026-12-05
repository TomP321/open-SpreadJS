import { Button, Typography, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from './store.ts';
import { DesignerIcon } from './icons.tsx';
import { resolveText } from './resolve.ts';
import type { PaletteGroup } from './command-palette-model.ts';

interface PaletteResultOptionProps {
  item: PaletteGroup['items'][number];
  index: number;
  active: boolean;
  onHighlight: (index: number) => void;
  onRun: (item: PaletteGroup['items'][number]) => void;
}

export const PaletteResultOption: FC<PaletteResultOptionProps> = ({
  item,
  index,
  active,
  onHighlight,
  onRun,
}) => {
  const { resources } = useDesigner();
  const { token } = theme.useToken();
  return (
    <Button
      role="option"
      aria-selected={active}
      aria-label={resolveText(item.title, resources)}
      tabIndex={-1}
      block
      color={active ? 'primary' : 'default'}
      variant={active ? 'filled' : 'text'}
      className="os-command-palette-option gc-command-palette-list-item"
      icon={
        item.iconClass ? (
          <DesignerIcon className={item.iconClass} size={token.fontSizeLG} />
        ) : undefined
      }
      onMouseEnter={() => onHighlight(index)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onRun(item)}
    >
      <Typography.Text ellipsis>
        {resolveText(item.title, resources)}
      </Typography.Text>
    </Button>
  );
};
