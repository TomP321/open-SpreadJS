import { useMemo } from 'react';
import type { TableColumnsType } from 'antd';

export interface FindResultRow {
  book?: string;
  sheet: string;
  cell: string;
  value: string;
}

export const useFindResultsTableColumns = (
  includeBook: boolean,
): TableColumnsType<FindResultRow> =>
  useMemo(() => {
    const columns: TableColumnsType<FindResultRow> = [
      { dataIndex: 'sheet', key: 'sheet', ellipsis: true },
      { dataIndex: 'cell', key: 'cell', ellipsis: true },
      { dataIndex: 'value', key: 'value', ellipsis: true },
    ];
    if (includeBook)
      columns.unshift({ dataIndex: 'book', key: 'book', ellipsis: true });
    return columns;
  }, [includeBook]);
