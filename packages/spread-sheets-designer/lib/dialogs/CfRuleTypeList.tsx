import { Flex, Listy, theme } from 'antd';
import type { FC, KeyboardEvent } from 'react';
import { T } from './t.ts';

interface CfRuleTypeListProps {
  labels: string[];
  selected: number;
  onSelect: (index: number) => void;
}

function navigate(event: KeyboardEvent<HTMLElement>): void {
  if (
    !(event.target instanceof HTMLElement) ||
    !event.target.matches('[role=option]')
  )
    return;
  const rows = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role=option]'),
  );
  const index = rows.indexOf(event.target);
  let next = index;
  switch (event.key) {
    case ' ':
      break;
    case 'ArrowDown':
    case 'ArrowRight':
      next = Math.min(rows.length - 1, index + 1);
      break;
    case 'ArrowUp':
    case 'ArrowLeft':
      next = Math.max(0, index - 1);
      break;
    default:
      return;
  }
  event.preventDefault();
  event.stopPropagation();
  rows[next]?.focus();
  rows[next]?.click();
}

export const CfRuleTypeList: FC<CfRuleTypeListProps> = ({
  labels,
  selected,
  onSelect,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex
      vertical
      role="listbox"
      className="gc-cf-types-list"
      aria-label={T('selectARuleType', 'Select a Rule Type:')}
      onKeyDown={navigate}
    >
      <Listy
        items={labels.map((label, index) => ({ label, index }))}
        rowKey="index"
        virtual={false}
        height={token.controlHeight * 7}
        styles={{ item: { padding: 0 } }}
        itemRender={({ label, index }) => (
          <Flex
            role="option"
            tabIndex={0}
            aria-selected={index === selected}
            data-value={String(index)}
            aria-label={`►${label}`}
            style={{
              minHeight: token.controlHeight,
              paddingInline: token.paddingXS,
              alignItems: 'center',
              cursor: 'pointer',
              background:
                index === selected ? token.controlItemBgActive : undefined,
            }}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onSelect(index);
              if (
                index !== selected &&
                document.activeElement instanceof HTMLElement
              )
                document.activeElement.blur();
            }}
          >
            <span className="gc-cf-type-text">{`►${label}`}</span>
          </Flex>
        )}
      />
    </Flex>
  );
};
