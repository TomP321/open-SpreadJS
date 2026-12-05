import { Flex, Table, theme } from 'antd';
import type { FC } from 'react';
import type { RuleRow } from './cf-rule-row.ts';
import { useCfManagerTableColumns } from './useCfManagerTableColumns.tsx';
import { T } from './t.ts';

interface CfManagerTableProps {
  rows: RuleRow[];
  selected: number;
  onSelect: (index: number) => void;
  onToggle: (row: RuleRow) => void;
}

export const CfManagerTable: FC<CfManagerTableProps> = ({
  rows,
  selected,
  onSelect,
  onToggle,
}) => {
  const { token } = theme.useToken();
  const columns = useCfManagerTableColumns(onToggle);
  return (
    <Flex
      vertical
      className="gc-cf-manager-table"
      style={{ overflow: 'auto', maxHeight: token.controlHeight * 8 }}
    >
      <Table
        aria-label={T(
          'conditionalFormattingRules',
          'Conditional Formatting Rules',
        )}
        size="small"
        columns={columns}
        dataSource={rows}
        rowKey="index"
        pagination={false}
        tableLayout="fixed"
        locale={{ emptyText: null }}
        onRow={(_row, index) => ({
          tabIndex: 0,
          'aria-selected': index === selected,
          style: {
            background:
              index === selected ? token.controlItemBgActive : undefined,
          },
          onClick: () => {
            if (index !== undefined) onSelect(index);
          },
        })}
      />
    </Flex>
  );
};
