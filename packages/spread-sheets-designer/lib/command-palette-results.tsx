import { Flex } from 'antd';
import type { FC } from 'react';
import { useDesigner } from './store.ts';
import { PaletteResultGroup } from './palette-result-group.tsx';
import { PaletteResultOption } from './palette-result-option.tsx';
import { resolveText } from './resolve.ts';
import type { PaletteGroup } from './command-palette-model.ts';

type PaletteEntry = PaletteGroup['items'][number];

interface CommandPaletteResultsProps {
  groups: PaletteGroup[];
  activeIndex: number;
  onHighlight: (index: number) => void;
  onRun: (item: PaletteEntry) => void;
}

export const CommandPaletteResults: FC<CommandPaletteResultsProps> = ({
  groups,
  activeIndex,
  onHighlight,
  onRun,
}) => {
  const { resources } = useDesigner();
  const label =
    resolveText('${res.panels.commandPalette}', resources) || 'Command Palette';
  let offset = 0;
  const groupsWithOffsets = groups.map((group) => {
    const startIndex = offset;
    offset += group.items.length;
    return { group, startIndex };
  });
  return (
    <Flex
      vertical
      gap="small"
      role="listbox"
      aria-label={label}
      className="gc-command-palette-list"
    >
      {groupsWithOffsets.map(({ group, startIndex }) => (
        <PaletteResultGroup key={group.label} label={group.label}>
          {group.items.map((item, offset) => (
            <PaletteResultOption
              key={`${item.name}:${item.title}`}
              item={item}
              index={startIndex + offset}
              active={startIndex + offset === activeIndex}
              onHighlight={onHighlight}
              onRun={onRun}
            />
          ))}
        </PaletteResultGroup>
      ))}
    </Flex>
  );
};
