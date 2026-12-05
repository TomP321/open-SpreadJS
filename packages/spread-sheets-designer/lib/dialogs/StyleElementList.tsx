import { Flex, Listy, Typography, theme } from 'antd';
import type { FC } from 'react';
import { uiKey } from '../resolve.ts';
import { T } from './t.ts';

interface StyleElement {
  key: string;
  label: string;
}

interface StyleElementListProps {
  label: string;
  elements: StyleElement[];
  selected: number;
  styles: Record<string, unknown>;
  onSelect: (index: number) => void;
}

export const StyleElementList: FC<StyleElementListProps> = ({
  label,
  elements,
  selected,
  styles,
  onSelect,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex
      vertical
      className="gc-table-style-list"
      role="listbox"
      aria-label={label}
      style={{ minWidth: 0 }}
    >
      <Listy
        items={elements}
        rowKey="key"
        height={token.controlHeight * 8}
        virtual={false}
        styles={{
          item: { padding: 0 },
          root: {
            background: token.colorBgContainer,
            border: `${token.lineWidth}px solid ${token.colorBorder}`,
            borderRadius: token.borderRadius,
          },
        }}
        itemRender={(item, index) => (
          <Flex
            align="center"
            role="option"
            aria-selected={index === selected}
            data-value={item.key}
            style={{
              background:
                index === selected ? token.controlItemBgActive : undefined,
              paddingInline: token.paddingXS,
              minHeight: token.controlHeight,
              cursor: 'pointer',
            }}
            onClick={() => onSelect(index)}
          >
            <Typography.Text strong={Boolean(styles[item.key])} ellipsis>
              {T(uiKey(item.label), item.label) || item.label}
            </Typography.Text>
          </Flex>
        )}
      />
    </Flex>
  );
};
