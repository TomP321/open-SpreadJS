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
import { Button, Table } from 'antd';
import type { FC } from 'react';
import { useIconTableColumns, type IconRow } from './useIconTableColumns.tsx';
import { useTabStyleTableColumns, type StyleRow } from './useTabStyleTableColumns.tsx';
import { T } from './t.ts';

interface IconStyleEditorProps {
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

const toRows = (value: unknown): IconRow[] =>
  Object.entries((value ?? {}) as Record<string, unknown>).map(([name, url]) => ({ name, url: String(url ?? '') }));

const fromRows = (rows: IconRow[]): Record<string, string> =>
  Object.fromEntries(rows.filter((row) => row.name.trim()).map((row) => [row.name.trim(), row.url]));

export const BuiltInFileIconsEditor: FC<IconStyleEditorProps> = ({ data, update }) => {
  const rows = toRows(data.icons);
  const write = (next: IconRow[]): void => update('icons', fromRows(next));
  const columns = useIconTableColumns(write, rows);
  return (
    <div className="gc-file-icons">
      <div className="gc-dialog-text">{T('fileIconsUsedByTheBuiltInFileCells', 'File icons used by the built-in file cells.')}</div>
      <Table columns={columns} dataSource={rows.map((row, index) => ({ ...row, index }))}
        rowKey="index" size="small" pagination={false} tableLayout="fixed" locale={{ emptyText: null }} />
      <Button size="small" onClick={() => write([...rows, { name: '', url: '' }])}>{T('add', 'Add')}</Button>
    </div>
  );
};

const TAB_STATES = ['normal', 'hover', 'selected'] as const;

export const TabStyleEditor: FC<IconStyleEditorProps> = ({ data, update }) => {
  const stored = (data.styles ?? {}) as Record<string, Record<string, string>>;
  const rows: StyleRow[] = TAB_STATES.map((state) => ({ state, backColor: stored[state]?.backColor ?? '', foreColor: stored[state]?.foreColor ?? '' }));
  const write = (next: StyleRow[]): void => {
    const styles: Record<string, Record<string, string>> = {};
    for (const row of next) if (row.backColor || row.foreColor) styles[row.state] = { ...(stored[row.state] ?? {}), backColor: row.backColor, foreColor: row.foreColor };
    update('styles', styles);
  };
  const columns = useTabStyleTableColumns(write, rows);
  return (
    <div className="gc-tab-styles">
      <div className="gc-dialog-text">{T('coloursOfTheSheetTabStates', 'Colours of the sheet-tab states.')}</div>
      <Table columns={columns} dataSource={rows} rowKey="state"
        size="small" pagination={false} tableLayout="fixed" locale={{ emptyText: null }} />
    </div>
  );
};
