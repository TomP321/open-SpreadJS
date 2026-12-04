import { Table } from 'antd';
import type { FC } from 'react';
import { useFindResultsTableColumns, type FindResultRow } from './useFindResultsTableColumns.ts';

interface FindResultsTableProps {
  rows: FindResultRow[];
  includeBook: boolean;
  ariaLabel?: string;
  className: string;
}

/** Read-only search results, preserving the template's column order. */
export const FindResultsTable: FC<FindResultsTableProps> = ({ rows, includeBook, ariaLabel, className }) => {
  const columns = useFindResultsTableColumns(includeBook);
  return (
    <Table
      className={className}
      aria-label={ariaLabel}
      columns={columns}
      dataSource={rows.map((row, index) => ({ ...row, key: index }))}
      pagination={false}
      showHeader={false}
      size="small"
      tableLayout="fixed"
      locale={{ emptyText: null }}
    />
  );
};
