import { Input, type TableColumnsType } from 'antd';
import { T } from './t.ts';

export interface StyleRow {
  state: string;
  backColor: string;
  foreColor: string;
}

export const useTabStyleTableColumns = (
  write: (rows: StyleRow[]) => void,
  rows: StyleRow[],
): TableColumnsType<StyleRow> => {
  const edit = (state: string, patch: Partial<StyleRow>) =>
    write(
      rows.map((item) => (item.state === state ? { ...item, ...patch } : item)),
    );
  return [
    {
      title: T('state', 'State'),
      key: 'state',
      render: (_, row) =>
        T(
          `state${row.state[0]!.toUpperCase()}${row.state.slice(1)}`,
          row.state,
        ),
    },
    {
      title: T('background', 'Background'),
      key: 'background',
      render: (_, row) => (
        <Input
          size="small"
          aria-label={`${row.state} background`}
          value={row.backColor}
          onChange={(event) =>
            edit(row.state, { backColor: event.target.value })
          }
        />
      ),
    },
    {
      title: T('text', 'Text'),
      key: 'text',
      render: (_, row) => (
        <Input
          size="small"
          aria-label={`${row.state} text colour`}
          value={row.foreColor}
          onChange={(event) =>
            edit(row.state, { foreColor: event.target.value })
          }
        />
      ),
    },
  ];
};
