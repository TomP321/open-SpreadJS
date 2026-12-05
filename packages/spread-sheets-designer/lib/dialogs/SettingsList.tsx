import { Flex, Listy, Typography, theme } from 'antd';
import type { FC, KeyboardEvent } from 'react';

interface SettingsListProps {
  label: string;
  entries: { key: number; label: string }[];
  selected: number;
  onSelect: (index: number) => void;
}

function navigate(event: KeyboardEvent<HTMLElement>): void {
  if (
    !(event.target instanceof HTMLElement) ||
    !event.target.matches('[role=option]')
  )
    return;
  const options = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role=option]'),
  );
  const index = options.indexOf(event.target);
  let next = index;
  switch (event.key) {
    case ' ':
      break;
    case 'ArrowUp':
    case 'ArrowLeft':
      if (options.length < 2) return;
      next = Math.max(0, index - 1);
      break;
    case 'ArrowDown':
    case 'ArrowRight':
      if (options.length < 2) return;
      next = Math.min(options.length - 1, index + 1);
      break;
    default:
      return;
  }
  event.preventDefault();
  event.stopPropagation();
  options[next]?.focus();
  options[next]?.click();
}

export const SettingsList: FC<SettingsListProps> = ({
  label,
  entries,
  selected,
  onSelect,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex
      className="gc-custom-list-gallery"
      vertical
      role="listbox"
      aria-label={label}
      onKeyDown={navigate}
    >
      <Listy
        items={entries}
        rowKey="key"
        virtual={false}
        height={token.controlHeight * 7}
        styles={{ item: { padding: 0 } }}
        itemRender={(entry) => (
          <Flex
            role="option"
            tabIndex={0}
            aria-selected={entry.key === selected}
            style={{
              background:
                entry.key === selected ? token.controlItemBgActive : undefined,
              padding: token.paddingXS,
              cursor: 'pointer',
            }}
            onClick={() => onSelect(entry.key)}
          >
            <Typography.Text ellipsis>{entry.label}</Typography.Text>
          </Flex>
        )}
      />
    </Flex>
  );
};
