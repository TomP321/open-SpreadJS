import { Table, theme } from 'antd';
import type { FC } from 'react';
import type { SortLevel } from '../data-engine.ts';
import { useSortLevelTableColumns, type SortLevelColumnProps } from './useSortLevelTableColumns.tsx';

interface SortLevelTableProps extends SortLevelColumnProps {
  levels: SortLevel[];
  selected: number;
  onSelect: (index: number) => void;
}

export const SortLevelTable: FC<SortLevelTableProps> = ({ levels, selected, onSelect, ...columnProps }) => {
  const { token } = theme.useToken();
  const columns = useSortLevelTableColumns(columnProps);
  return <div className="gc-custom-sort-list">
    <Table columns={columns} dataSource={levels.map((level, index) => ({ ...level, index }))}
      rowKey="index" pagination={false} size="small" tableLayout="fixed"
      locale={{ emptyText: null }}
      onRow={(level) => ({
        style: { background: level.index === selected ? token.controlItemBgActive : undefined },
        onClick: () => onSelect(level.index),
      })} />
  </div>;
};
