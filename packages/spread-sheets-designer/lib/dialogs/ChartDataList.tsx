import { Flex, Listy, Typography, theme } from 'antd';
import type { FC, KeyboardEvent } from 'react';

interface ChartDataListProps {
  label: string;
  items: { key: string; text: string }[];
  selected?: number;
  onSelect?: (index: number) => void;
}

/** Listy wraps each option, so preserve the dialog's existing clamped arrow
 * navigation across the wrappers. Enter remains the dialog's default action. */
function navigate(event: KeyboardEvent<HTMLElement>): void {
  if (
    !(event.target instanceof HTMLElement) ||
    !event.target.matches('[role=option]')
  )
    return;
  if (event.key === ' ') {
    event.preventDefault();
    event.stopPropagation();
    event.target.click();
    return;
  }
  const options = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role=option]'),
  );
  if (options.length < 2) return;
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
    default:
      return;
  }
  event.preventDefault();
  event.stopPropagation();
  options[next]?.focus();
  options[next]?.click();
}

/** Chart series can be selected; category labels are read-only text. */
export const ChartDataList: FC<ChartDataListProps> = ({
  label,
  items,
  selected,
  onSelect,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex
      vertical
      role="listbox"
      aria-label={label}
      onKeyDown={onSelect ? navigate : undefined}
      style={{
        minWidth: 0,
        border: `${token.lineWidth}px solid ${token.colorBorder}`,
        borderRadius: token.borderRadius,
        overflow: 'hidden',
      }}
    >
      <Listy
        items={items}
        rowKey="key"
        height={token.controlHeight * 6}
        virtual={false}
        styles={{
          root: { background: token.colorBgContainer },
          item: { padding: 0 },
        }}
        itemRender={(item, index) => (
          <Flex
            role={onSelect ? 'option' : undefined}
            aria-selected={onSelect ? index === selected : undefined}
            tabIndex={onSelect ? 0 : undefined}
            onClick={onSelect ? () => onSelect(index) : undefined}
            style={{
              padding: token.paddingXS,
              background:
                index === selected ? token.controlItemBgActive : undefined,
              cursor: onSelect ? 'pointer' : undefined,
            }}
          >
            <Typography.Text ellipsis>{item.text}</Typography.Text>
          </Flex>
        )}
      />
    </Flex>
  );
};
