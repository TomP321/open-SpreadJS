/*
 * Small editors for the option objects that the Settings dialogs reach through
 * their `Manage …` buttons: the workbook's built-in file icons
 * (`options.builtInFileIcons`) and the sheet-tab state styles
 * (`options.defaultSheetTabStyles`).
 *
 * Both options are free-form maps in the contract, so these editors keep the
 * shape simple and honest: a name and a value per row, written straight back to
 * the workbook option so `toJSON()` round-trips what the user entered.
 */
import { Button, Flex, Table, Typography, theme } from 'antd';
import type { FC } from 'react';
import { useIconTableColumns, type IconRow } from './useIconTableColumns.tsx';
import {
  useTabStyleTableColumns,
  type StyleRow,
} from './useTabStyleTableColumns.tsx';
import { T } from './t.ts';

interface IconStyleEditorProps {
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

const toRows = (value: unknown): IconRow[] =>
  // Workbook options supply a free-form icon map, so entries have unknown values.
  Object.entries((value ?? {}) as Record<string, unknown>).map(
    ([name, url]) => ({ name, url: String(url ?? '') }),
  );

const fromRows = (rows: IconRow[]): Record<string, string> =>
  Object.fromEntries(
    rows
      .filter((row) => row.name.trim())
      .map((row) => [row.name.trim(), row.url]),
  );

export const BuiltInFileIconsEditor: FC<IconStyleEditorProps> = ({
  data,
  update,
}) => {
  const rows = toRows(data.icons);
  const write = (next: IconRow[]): void => update('icons', fromRows(next));
  const columns = useIconTableColumns(write, rows);
  const { token } = theme.useToken();
  return (
    <Flex
      className="gc-file-icons"
      vertical
      gap="small"
      style={{ minWidth: 0 }}
    >
      <Typography.Text>
        {T(
          'fileIconsUsedByTheBuiltInFileCells',
          'File icons used by the built-in file cells.',
        )}
      </Typography.Text>
      <Flex
        vertical
        style={{
          overflow: 'auto',
          maxHeight: token.controlHeight * 8,
          maxWidth: '100%',
        }}
      >
        <Table
          columns={columns}
          dataSource={rows.map((row, index) => ({ ...row, index }))}
          style={{ minWidth: token.controlHeight * 12 }}
          rowKey="index"
          size="small"
          pagination={false}
          tableLayout="fixed"
          locale={{ emptyText: null }}
        />
      </Flex>
      <Button
        size="small"
        style={{ alignSelf: 'start' }}
        onClick={() => write([...rows, { name: '', url: '' }])}
      >
        {T('add', 'Add')}
      </Button>
    </Flex>
  );
};

const TAB_STATES = ['normal', 'hover', 'selected'];

export const TabStyleEditor: FC<IconStyleEditorProps> = ({ data, update }) => {
  // The sheet tab style template provides a map of state names to colour records.
  const stored = (data.styles ?? {}) as Record<string, Record<string, string>>;
  const rows: StyleRow[] = TAB_STATES.map((state) => ({
    state,
    backColor: stored[state]?.backColor ?? '',
    foreColor: stored[state]?.foreColor ?? '',
  }));
  const write = (next: StyleRow[]): void => {
    const styles: Record<string, Record<string, string>> = {};
    for (const row of next)
      if (row.backColor || row.foreColor)
        styles[row.state] = {
          ...(stored[row.state] ?? {}),
          backColor: row.backColor,
          foreColor: row.foreColor,
        };
    update('styles', styles);
  };
  const columns = useTabStyleTableColumns(write, rows);
  const { token } = theme.useToken();
  return (
    <Flex
      className="gc-tab-styles"
      vertical
      gap="small"
      style={{ minWidth: 0 }}
    >
      <Typography.Text>
        {T('coloursOfTheSheetTabStates', 'Colours of the sheet-tab states.')}
      </Typography.Text>
      <Flex vertical style={{ overflow: 'auto', maxWidth: '100%' }}>
        <Table
          columns={columns}
          dataSource={rows}
          rowKey="state"
          style={{ minWidth: token.controlHeight * 12 }}
          size="small"
          pagination={false}
          tableLayout="fixed"
          locale={{ emptyText: null }}
        />
      </Flex>
    </Flex>
  );
};
