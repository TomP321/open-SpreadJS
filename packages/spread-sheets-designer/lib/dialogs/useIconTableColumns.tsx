import { Button, Input, type TableColumnsType } from 'antd';
import { T } from './t.ts';

export interface IconRow {
  name: string;
  url: string;
}
export interface IndexedIconRow extends IconRow {
  index: number;
}

export const useIconTableColumns = (
  write: (rows: IconRow[]) => void,
  rows: IconRow[],
): TableColumnsType<IndexedIconRow> => {
  const edit = (index: number, patch: Partial<IconRow>) =>
    write(
      rows.map((item, at) => (at === index ? { ...item, ...patch } : item)),
    );
  return [
    {
      title: T('name', 'Name'),
      key: 'name',
      render: (_, row) => (
        <Input
          size="small"
          aria-label={`Icon name ${row.index + 1}`}
          value={row.name}
          onChange={(event) => edit(row.index, { name: event.target.value })}
        />
      ),
    },
    {
      title: T('image', 'Image'),
      key: 'url',
      render: (_, row) => (
        <Input
          size="small"
          aria-label={`Icon image ${row.index + 1}`}
          value={row.url}
          onChange={(event) => edit(row.index, { url: event.target.value })}
        />
      ),
    },
    {
      key: 'actions',
      render: (_, row) => (
        <Button
          size="small"
          onClick={() => write(rows.filter((_, at) => at !== row.index))}
        >
          {T('delete', 'Delete')}
        </Button>
      ),
    },
  ];
};
