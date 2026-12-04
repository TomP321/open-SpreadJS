import { Table, theme } from 'antd';
import type { FC } from 'react';
import type { CellStateRow } from './CellStatesDialogs.tsx';
import { useCellStatesTableColumns } from './useCellStatesTableColumns.tsx';
import { T } from './t.ts';

interface CellStatesTableProps {
  rows: CellStateRow[];
  selected: number;
  onSelect: (index: number) => void;
}

export const CellStatesTable: FC<CellStatesTableProps> = ({ rows, selected, onSelect }) => {
  const { token } = theme.useToken();
  const columns = useCellStatesTableColumns();
  return <div className="gc-cell-states-list">
    <Table aria-label={T('cellStateList', 'Cell State list:')} size="small"
      columns={columns} dataSource={rows.map((row, index) => ({ ...row, index }))}
      rowKey="index" pagination={false} tableLayout="fixed" locale={{ emptyText: null }}
      onRow={(row) => ({
        tabIndex: 0,
        'aria-selected': row.index === selected,
        style: { background: row.index === selected ? token.controlItemBgActive : undefined },
        onClick: () => onSelect(row.index),
      })} />
  </div>;
};
