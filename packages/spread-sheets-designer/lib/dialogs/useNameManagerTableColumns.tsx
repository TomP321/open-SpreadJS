import { Flex, Typography, type TableColumnsType } from 'antd';
import type { DefinedNameEntry } from '../defined-names.ts';
import type { NameColumn, NameSort } from './name-manager-columns.ts';

export function useNameManagerTableColumns(
  columns: NameColumn[],
  sort: NameSort | undefined,
  onSort: (key: string) => void,
): TableColumnsType<DefinedNameEntry> {
  return columns.map((column) => {
    const active = sort?.key === column.key;
    const descending = sort?.direction === -1;
    let sortDirection: 'none' | 'descending' | 'ascending' = 'none';
    if (active) sortDirection = descending ? 'descending' : 'ascending';
    // Table's built-in sorter adds five Tab stops and overrides the header's
    // accessible name. Keep the Name Manager click-to-sort keyboard contract.
    return {
      title: (
        <Flex align="center" justify="space-between" gap="small">
          <Typography.Text ellipsis>{column.label}</Typography.Text>
          <span aria-hidden="true">{active && !descending ? '▴' : '▾'}</span>
        </Flex>
      ),
      key: column.key,
      ellipsis: true,
      render: (_value, entry) => column.text(entry),
      onHeaderCell: () => ({
        'aria-label': `${column.label} sort`,
        'aria-sort': sortDirection,
        onClick: () => onSort(column.key),
        style: { cursor: 'pointer' },
      }),
    };
  });
}
