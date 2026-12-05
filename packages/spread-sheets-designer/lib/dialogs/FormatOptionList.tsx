import { Flex, Listy, theme } from 'antd';
import type { CSSProperties, FC, KeyboardEvent, ReactNode } from 'react';

interface FormatOption {
  key: string;
  label: string;
  content?: ReactNode;
  selected?: boolean;
  className?: string;
  style?: CSSProperties;
}

interface FormatOptionListProps {
  className: string;
  itemClass?: string;
  label?: string;
  height: number;
  options: FormatOption[];
  onSelect?: (key: string) => void;
  keyboard?: boolean;
  listbox?: boolean;
}

export const FormatOptionList: FC<FormatOptionListProps> = ({
  className,
  itemClass,
  label,
  height,
  options,
  onSelect,
  keyboard,
  listbox,
}) => {
  const { token } = theme.useToken();
  const navigate = (event: KeyboardEvent<HTMLElement>): void => {
    if (
      !keyboard ||
      !(event.target instanceof HTMLElement) ||
      !event.target.matches('[role=option]')
    )
      return;
    const choices = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role=option]'),
    );
    const index = choices.indexOf(event.target);
    if (event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      choices[index]?.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      event.stopPropagation();
      const next =
        choices[
          Math.max(
            0,
            Math.min(
              choices.length - 1,
              index + (event.key === 'ArrowDown' ? 1 : -1),
            ),
          )
        ];
      next?.focus();
      next?.click();
      // Category navigation intentionally relinquishes focus after selection.
      if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur();
    }
  };
  return (
    <Flex
      vertical
      className={className}
      role={listbox ? 'listbox' : undefined}
      aria-label={label}
      onKeyDown={navigate}
    >
      <Listy
        items={options}
        rowKey="key"
        virtual={false}
        height={height}
        styles={{ item: { padding: 0 } }}
        itemRender={(item) => (
          <Flex
            role="option"
            aria-label={item.label}
            title={item.label}
            aria-selected={item.selected}
            tabIndex={keyboard ? 0 : undefined}
            className={[
              itemClass,
              item.className,
              item.selected ? 'selected' : undefined,
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={onSelect ? () => onSelect(item.key) : undefined}
            style={{
              background: item.selected ? token.controlItemBgActive : undefined,
              cursor: onSelect ? 'pointer' : undefined,
              ...item.style,
            }}
          >
            {item.content ?? item.label}
          </Flex>
        )}
      />
    </Flex>
  );
};
