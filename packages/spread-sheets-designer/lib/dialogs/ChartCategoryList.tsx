import { Flex, Listy, Typography, theme } from 'antd';
import type { FC, KeyboardEvent } from 'react';
import { CHART_CATEGORY_ICONS } from './chart-category-icons.ts';
import { CHART_TYPE_CATEGORIES } from './chart-type-catalog.ts';
import { ChartTileArt } from './ChartTileArt.tsx';
import { T } from './t.ts';

interface ChartCategoryListProps {
  selected: string;
  onSelect: (name: string) => void;
}

/** Keep all categories tabbable and move the selection with clamped arrows. */
function navigate(event: KeyboardEvent<HTMLElement>): void {
  if (
    !(event.target instanceof HTMLElement) ||
    !event.target.matches('[role=option]')
  )
    return;
  const options = [
    ...event.currentTarget.querySelectorAll<HTMLElement>('[role=option]'),
  ];
  const index = options.indexOf(event.target);
  let next = index;
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowRight':
      next = Math.min(options.length - 1, index + 1);
      break;
    case 'ArrowUp':
    case 'ArrowLeft':
      next = Math.max(0, index - 1);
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

export const ChartCategoryList: FC<ChartCategoryListProps> = ({
  selected,
  onSelect,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex
      vertical
      className="gc-chart-type-categories"
      role="listbox"
      aria-label={T('chartCategory', 'Chart category')}
      onKeyDown={navigate}
      style={{
        flex: `1 1 ${token.controlHeight * 5}px`,
        maxHeight: token.controlHeight * 14,
        overflowY: 'auto',
        minWidth: 0,
      }}
    >
      <Listy
        items={CHART_TYPE_CATEGORIES.map((name) => ({ name }))}
        rowKey="name"
        virtual={false}
        styles={{ item: { padding: 0 } }}
        itemRender={({ name }) => (
          <Flex
            gap="small"
            align="center"
            role="option"
            tabIndex={0}
            aria-selected={name === selected}
            style={{
              padding: token.paddingXS,
              background:
                name === selected ? token.controlItemBgActive : undefined,
              cursor: 'pointer',
            }}
            onClick={() => onSelect(name)}
          >
            <ChartTileArt kind={CHART_CATEGORY_ICONS[name] ?? 'column'} sm />
            <Typography.Text ellipsis>{name}</Typography.Text>
          </Flex>
        )}
      />
    </Flex>
  );
};
