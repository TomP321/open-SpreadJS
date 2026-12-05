import { Table, theme } from 'antd';
import type { FC } from 'react';
import type { DefinedNameEntry } from '../defined-names.ts';
import type { NameColumn, NameSort } from './name-manager-columns.ts';
import { useNameManagerTableColumns } from './useNameManagerTableColumns.tsx';

interface NameManagerTableProps {
  label: string;
  entries: DefinedNameEntry[];
  columns: NameColumn[];
  showHeader: boolean;
  selected?: string;
  sort?: NameSort;
  onSort: (key: string) => void;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
}

export const NameManagerTable: FC<NameManagerTableProps> = ({
  label,
  entries,
  columns,
  showHeader,
  selected,
  sort,
  onSort,
  onSelect,
  onEdit,
}) => {
  const { token } = theme.useToken();
  const tableColumns = useNameManagerTableColumns(columns, sort, onSort);
  return (
    <div
      role="listbox"
      className="gc-name-list"
      aria-label={label}
      style={{
        minHeight: token.controlHeight * 7,
        minWidth: 0,
        overflow: 'auto',
      }}
    >
      <Table
        size="small"
        columns={tableColumns}
        dataSource={entries}
        rowKey="id"
        pagination={false}
        tableLayout="fixed"
        showHeader={showHeader}
        locale={{ emptyText: null }}
        scroll={{ x: token.controlHeight * 16, y: token.controlHeight * 6 }}
        onRow={(entry) => ({
          role: 'option',
          tabIndex: 0,
          'aria-selected': entry.id === selected,
          style: {
            background:
              entry.id === selected ? token.controlItemBgActive : undefined,
          },
          onClick: () => onSelect(entry.id),
          onDoubleClick: () => onEdit(entry.id),
          onKeyDown: (event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              event.stopPropagation();
              onEdit(entry.id);
            }
          },
        })}
      />
    </div>
  );
};
