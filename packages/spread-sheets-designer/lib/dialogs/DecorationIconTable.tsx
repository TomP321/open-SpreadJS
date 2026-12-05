import { Table } from 'antd';
import type { FC } from 'react';
import {
  useDecorationTableColumns,
  type DecorationIcon,
} from './useDecorationTableColumns.tsx';
import { T } from './t.ts';

interface DecorationIconTableProps {
  icons: DecorationIcon[];
  onChange: (icons: DecorationIcon[]) => void;
  positions: { text: string; value: string }[];
}

export const DecorationIconTable: FC<DecorationIconTableProps> = ({
  icons,
  onChange,
  positions,
}) => {
  const columns = useDecorationTableColumns(icons, onChange, positions);
  return (
    <Table
      className="gc-format-icons-grid"
      aria-label={T('icons', 'Icons')}
      size="small"
      rowKey="index"
      dataSource={icons.map((icon, index) => ({ ...icon, index }))}
      columns={columns}
      pagination={false}
      tableLayout="fixed"
      locale={{ emptyText: null }}
    />
  );
};
