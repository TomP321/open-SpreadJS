import { Flex, Listy, Typography, theme } from 'antd';
import type { FC, KeyboardEvent } from 'react';

interface FunctionOptionListProps {
  label: string;
  names: string[];
  selected: string;
  virtual?: boolean;
  displayName: (name: string) => string;
  onSelect: (name: string) => void;
  onOpen?: (name: string) => void;
}

// Listy wraps its rows; navigate the mounted options rather than DOM siblings.
function handleNavigation(event: KeyboardEvent<HTMLElement>): void {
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
    case 'ArrowUp':
    case 'ArrowLeft':
      next = Math.max(0, index - 1);
      break;
    case 'ArrowDown':
    case 'ArrowRight':
      next = Math.min(options.length - 1, index + 1);
      break;
    case ' ':
      break;
    default:
      return;
  }
  event.preventDefault();
  event.stopPropagation();
  options[next]?.focus();
  options[next]?.click();
}

export const FunctionOptionList: FC<FunctionOptionListProps> = ({
  label,
  names,
  selected,
  virtual = false,
  displayName,
  onSelect,
  onOpen,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex
      vertical
      className="gc-fn-list"
      style={{ flex: `1 1 ${token.controlHeight * 8}px`, minWidth: 0 }}
    >
      <Typography.Text>{label}</Typography.Text>
      <Flex
        vertical
        role="listbox"
        aria-label={label}
        onKeyDown={handleNavigation}
      >
        <Listy
          items={names.map((name) => ({ name }))}
          rowKey="name"
          virtual={virtual}
          height={token.controlHeight * 10}
          styles={{
            item: { padding: 0 },
            root: {
              border: `${token.lineWidth}px solid ${token.colorBorder}`,
              borderRadius: token.borderRadius,
            },
          }}
          itemRender={({ name }) => (
            <Flex
              role="option"
              tabIndex={0}
              aria-selected={name === selected}
              align="center"
              style={{
                background:
                  name === selected ? token.controlItemBgActive : undefined,
                paddingInline: token.paddingXS,
                minHeight: token.controlHeight,
                cursor: 'pointer',
              }}
              onClick={() => onSelect(name)}
              onDoubleClick={onOpen ? () => onOpen(name) : undefined}
            >
              <Typography.Text ellipsis>{displayName(name)}</Typography.Text>
            </Flex>
          )}
        />
      </Flex>
    </Flex>
  );
};
