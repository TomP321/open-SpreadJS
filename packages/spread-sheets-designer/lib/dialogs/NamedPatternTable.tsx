import { Flex, Table, theme } from 'antd';
import type { FC } from 'react';
import {
  useNamedPatternTableColumns,
  type NamedPattern,
} from './useNamedPatternTableColumns.ts';

interface NamedPatternTableProps {
  label: string;
  nameLabel: string;
  patternLabel: string;
  patterns: NamedPattern[];
  selected: string;
  onSelect: (entry: NamedPattern) => void;
}

export const NamedPatternTable: FC<NamedPatternTableProps> = ({
  label,
  nameLabel,
  patternLabel,
  patterns,
  selected,
  onSelect,
}) => {
  const { token } = theme.useToken();
  const columns = useNamedPatternTableColumns(nameLabel, patternLabel);
  return (
    <Flex
      vertical
      className="gc-pattern-list"
      role="listbox"
      aria-label={label}
      style={{
        minWidth: 0,
        maxWidth: '100%',
        maxHeight: token.controlHeight * 8,
        overflow: 'auto',
      }}
    >
      <Table<NamedPattern>
        columns={columns}
        dataSource={patterns}
        rowKey="name"
        pagination={false}
        size="small"
        tableLayout="fixed"
        locale={{ emptyText: null }}
        onRow={(entry) => ({
          role: 'option',
          tabIndex: 0,
          'aria-selected': entry.name === selected,
          style: {
            background:
              entry.name === selected ? token.controlItemBgActive : undefined,
            cursor: 'pointer',
          },
          onClick: () => onSelect(entry),
        })}
      />
    </Flex>
  );
};
