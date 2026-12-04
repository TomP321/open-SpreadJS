import { Button, Flex, Typography, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from './store.ts';
import { DesignerIcon } from './icons.tsx';
import { resolveText } from './resolve.ts';
import type { PaletteGroup } from './command-palette-model.ts';

type PaletteEntry = PaletteGroup['items'][number];

interface CommandPaletteResultsProps {
  groups: PaletteGroup[];
  activeIndex: number;
  onHighlight: (index: number) => void;
  onRun: (item: PaletteEntry) => void;
}

interface PaletteResultGroupProps extends Omit<CommandPaletteResultsProps, 'groups'> {
  group: PaletteGroup;
  startIndex: number;
}

const PaletteResultGroup: FC<PaletteResultGroupProps> = ({ group, startIndex, activeIndex, onHighlight, onRun }) => {
  const { resources } = useDesigner();
  const { token } = theme.useToken();
  const title = resolveText(group.label, resources);
  return (
    <Flex vertical role="group" aria-label={title}>
      <Typography.Text strong>{title}</Typography.Text>
      {group.items.map((item, offset) => (
        <Button
          key={`${item.name}:${item.title}`}
          role="option"
          aria-selected={startIndex + offset === activeIndex}
          aria-label={resolveText(item.title, resources)}
          tabIndex={-1}
          block
          color={startIndex + offset === activeIndex ? 'primary' : 'default'}
          variant={startIndex + offset === activeIndex ? 'filled' : 'text'}
          className="os-command-palette-option"
          icon={item.iconClass ? <DesignerIcon className={item.iconClass} size={token.fontSizeLG} /> : undefined}
          onMouseEnter={() => onHighlight(startIndex + offset)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onRun(item)}
        >
          <Typography.Text ellipsis>{resolveText(item.title, resources)}</Typography.Text>
        </Button>
      ))}
    </Flex>
  );
};

export const CommandPaletteResults: FC<CommandPaletteResultsProps> = ({ groups, ...props }) => {
  const { resources } = useDesigner();
  const label = resolveText('${res.panels.commandPalette}', resources) || 'Command Palette';
  return (
    <Flex vertical gap="small" role="listbox" aria-label={label} className="gc-command-palette-list">
      {groups.map((group, index) => (
        <PaletteResultGroup
          key={group.label}
          group={group}
          startIndex={groups.slice(0, index).reduce((count, previous) => count + previous.items.length, 0)}
          {...props}
        />
      ))}
    </Flex>
  );
};
