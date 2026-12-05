import { Flex, Listy, Typography, theme } from 'antd';
import type { FC, KeyboardEvent, MouseEvent } from 'react';

interface DialogOption {
  key: number;
  label: string;
  selected: boolean;
  active?: boolean;
}

interface DialogOptionListProps {
  label?: string;
  className?: string;
  options: DialogOption[];
  visibleRows: number;
  listbox?: boolean;
  multiple?: boolean;
  onSelect: (key: number, event: MouseEvent<HTMLElement>) => void;
  onHighlight?: (key: number) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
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

/** Listy rows keep the dialog model: Enter submits the default action, not an option. */
export const DialogOptionList: FC<DialogOptionListProps> = ({
  label,
  className,
  options,
  visibleRows,
  listbox,
  multiple,
  onSelect,
  onHighlight,
  onKeyDown,
}) => {
  const { token } = theme.useToken();
  const optionBackground = (item: DialogOption): string | undefined => {
    if (item.selected) return token.controlItemBgActive;
    if (item.active) return token.controlItemBgHover;
    return undefined;
  };
  return (
    <Flex
      vertical
      className={className}
      role={listbox ? 'listbox' : undefined}
      aria-label={label}
      aria-multiselectable={multiple || undefined}
      tabIndex={multiple ? 0 : undefined}
      onKeyDown={onKeyDown ?? navigate}
    >
      {options.length === 0 && (
        <div
          className="gc-option-list-empty"
          style={{
            height: visibleRows * token.controlHeight,
            border: `${token.lineWidth}px solid ${token.colorBorder}`,
            borderRadius: token.borderRadius,
          }}
        />
      )}
      {options.length > 0 && (
        <Listy
          items={options}
          rowKey="key"
          virtual={false}
          height={visibleRows * token.controlHeight}
          styles={{
            item: { padding: 0 },
            root: {
              border: `${token.lineWidth}px solid ${token.colorBorder}`,
              borderRadius: token.borderRadius,
            },
          }}
          itemRender={(item) => (
            <Flex
              role="option"
              tabIndex={0}
              aria-selected={item.selected}
              align="center"
              onMouseEnter={() => onHighlight?.(item.key)}
              onClick={(event) => onSelect(item.key, event)}
              style={{
                minHeight: token.controlHeight,
                paddingInline: token.paddingXS,
                cursor: 'pointer',
                background: optionBackground(item),
                outline: item.active
                  ? `${token.lineWidth}px solid ${token.colorPrimaryBorder}`
                  : undefined,
                outlineOffset: item.active ? -token.lineWidth : undefined,
              }}
            >
              <Typography.Text ellipsis>{item.label}</Typography.Text>
            </Flex>
          )}
        />
      )}
    </Flex>
  );
};
