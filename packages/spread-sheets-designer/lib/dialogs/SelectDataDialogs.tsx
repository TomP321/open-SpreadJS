/*
 * TASK 116: the "Select Data Source" dialog (Chart Design ▸ Data ▸ Select Data, and the
 * chart context menu). Structure measured black-box on the running trial
 * (`apps/designer-compare`, `?side=official`): a 706x448 dialog — "Chart data range:" editor
 * with a range-picker button, a centred "Switch Row/Column" button flanked by the trial's two
 * curved arrows, a "Legend Entries (Series)" panel (Add / Edit / Remove + Move Up / Move Down
 * and the series list), a "Horizontal (Category) Axis Labels" panel (Edit + the category list),
 * a "Hidden and Empty Cells" button and OK/Cancel. Add and Edit open a 213x181 sub-dialog
 * ("Add Series" / "Edit Series": Series name + Series yValues), and Hidden and Empty Cells
 * opens "Hidden and Empty Cell Settings" (Show empty cell as: Gaps / Zero / Connect data points
 * with line, Show #N/A as an empty cell, Show data in hidden rows and columns). The series list
 * shows the NAME TEXT of each series (North/South/…), not the reference, like the trial.
 * Everything goes through the public chart API (`dataRange`, `series().add/set/remove`,
 * `switchDataOrientation`, `displayBlanksAs`, `displayNaAsBlank`, `ignoreHidden`).
 */
import React from 'react';
import type { GC } from '@mescius/spread-sheets';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { chartsOf } from '../core-internals.ts';
import { T } from './t.ts';

/** One row of the dialog's working copy of the series list. */
export interface SelectDataSeriesDraft { name: string; values: string }

/** The dialog data `showSelectDataDialog` builds. */
export interface SelectDataDraft {
  chartName: string;
  range: string;
  /** The trial starts from the chart's own orientation and flips it on Switch Row/Column. */
  rowsAsSeries: boolean;
  series: SelectDataSeriesDraft[];
  categoryRange: string;
  categories: string[];
  selected: number;
}

/** `Sheet1!$A$2` (or `$A$2`) -> the cell's displayed text; anything else is returned as-is. */
export function refText(designer: Designer, ref: string): string {
  const raw = String(ref ?? '').trim();
  const match = /^(?:'([^']+)'|([^!]+))?!?\$?([A-Z]+)\$?(\d+)$/.exec(raw);
  if (!match) return raw;
  const sheetName = match[1] ?? match[2];
  const sheet = sheetName ? designer.getWorkbook().getSheetFromName(sheetName) : designer.getWorkbook().getActiveSheet();
  if (!sheet) return raw;
  let col = 0;
  for (const ch of match[3]) col = col * 26 + (ch.charCodeAt(0) - 64);
  const value = sheet.getValue(Number(match[4]) - 1, col - 1);
  return value === null || value === undefined || value === '' ? raw : String(value);
}

const A1 = (row: number, col: number): string => `$${String.fromCharCode(65 + col)}$${row + 1}`;

/** The list item labels the trial paints: series names and category texts. */
function seriesLabel(designer: Designer, item: SelectDataSeriesDraft): string {
  return item.name ? refText(designer, item.name) : T('blankSeries', '(blank series)');
}

export function SelectDataBody({ designer, data, update }: { designer: Designer; data: SelectDataDraft; update: (path: string, value: unknown) => void }): React.ReactElement {
  const series = data.series ?? [];
  const select = (index: number): void => update('selected', index);
  const move = (delta: number): void => {
    const index = Number(data.selected ?? 0);
    const target = index + delta;
    if (target < 0 || target >= series.length) return;
    const next = series.slice();
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    update('series', next);
    update('selected', target);
  };
  const editSeries = (index: number | null): void => {
    const item = index === null ? { name: '', values: '' } : series[index];
    designer.showDialog(index === null ? 'addSeriesDialogTemplate' : 'editSeriesDialogTemplate', { ...item }, (result: Record<string, unknown>) => {
      const draft = { name: String(result.name ?? '').trim(), values: String(result.values ?? '').trim() };
      if (!draft.values && !draft.name) return;
      const next = series.slice();
      if (index === null) next.push(draft);
      else next[index] = draft;
      update('series', next);
      update('selected', index === null ? next.length - 1 : index);
    }, () => undefined);
  };
  const editCategories = (): void => {
    designer.showDialog('chartCategoryLabelsDialogTemplate', { range: data.categoryRange ?? '' }, (result: Record<string, unknown>) => {
      const range = String(result.range ?? '').trim();
      update('categoryRange', range);
      update('categories', readRangeTexts(designer, range));
    }, () => undefined);
  };
  const hiddenAndEmpty = (): void => {
    const chart = chartsOf(designer.getWorkbook().getActiveSheet()).get(data.chartName);
    if (!chart) return;
    const current = (chart as { displayBlanksAs?: () => number; displayNaAsBlank?: () => boolean; ignoreHidden?: () => boolean });
    designer.showDialog('hiddenEmptyCellsDialogTemplate', {
      blanks: Number(current.displayBlanksAs?.() ?? 0),
      naAsBlank: current.displayNaAsBlank?.() === true,
      hidden: current.ignoreHidden?.() === true,
    }, (result: Record<string, unknown>) => {
      (chart as { displayBlanksAs: (value: number) => unknown }).displayBlanksAs(Number(result.blanks ?? 0));
      (chart as { displayNaAsBlank: (value: boolean) => unknown }).displayNaAsBlank(result.naAsBlank === true);
      (chart as { ignoreHidden: (value: boolean) => unknown }).ignoreHidden(result.hidden === true);
      designer.invalidate();
    }, () => undefined);
  };
  const switchOrientation = (): void => {
    /* Flip the series/category split over the chart's data rectangle, like the trial's
     * `switchDataOrientation()`: the working copy is what the lists paint, OK writes it. */
    update('rowsAsSeries', data.rowsAsSeries === false);
    update('series', flippedSeries(designer, data));
    update('categories', flippedCategories(designer, data));
    update('selected', 0);
  };
  const pickRange = (): void => {
    /* The trial's little range button takes the current sheet selection as the chart's
     * data range (the same rule the other range-picker buttons use). */
    const sheet = designer.getWorkbook().getActiveSheet();
    const range = (sheet.getSelections?.() ?? []).find(Boolean);
    if (!range) return;
    const endRow = range.row + Math.max(1, range.rowCount) - 1;
    const endCol = range.col + Math.max(1, range.colCount) - 1;
    update('range', `=${sheet.name()}!${A1(range.row, range.col)}:${A1(endRow, endCol)}`);
  };
  return (
    <div className="sd-select-data">
      <div className="sd-select-data-range">
        <label htmlFor="sd-select-data-range-input">{T('chartDataRange', 'Chart data range:')}</label>
        <input id="sd-select-data-range-input" className="gc-dialog-input" value={data.range} onChange={(event) => update('range', event.target.value)} />
        <button className="sd-select-data-pick" type="button" aria-label={T('chartDataRange', 'Chart data range:')} onClick={pickRange}>
          <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true">
            <rect x="1" y="1" width="16" height="12" fill="#ffffff" stroke="#5b9bd5" />
            <path d="M1 5H17M1 9H17M6 1V13M11 1V13" stroke="#bdd7ee" />
            <rect x="6" y="1" width="5" height="4" fill="#5b9bd5" />
          </svg>
        </button>
      </div>
      <div className="sd-select-data-switch">
        <span className="sd-switch-arrow sd-switch-arrow-left" aria-hidden="true" />
        <button type="button" className="gc-dialog-secondary sd-switch-row-column" onClick={switchOrientation}>
          <svg width="16" height="16" viewBox="0 0 32 32" aria-hidden="true">
            <rect x="3" y="4" width="26" height="24" fill="none" stroke="#7f7f7f" strokeWidth="2" />
            <path d="M3 12H29M3 20H29M11 4V28M21 4V28" stroke="#c8c8c8" strokeWidth="1.5" />
            <rect x="11" y="12" width="10" height="8" fill="#5b9bd5" />
          </svg>
          <span>{T('switchRowColumn', 'Switch Row/Column')}</span>
        </button>
        <span className="sd-switch-arrow sd-switch-arrow-right" aria-hidden="true" />
      </div>
      <div className="sd-select-data-panels">
        <div className="sd-select-data-panel">
          <div className="sd-select-data-panel-title">{T('legendEntries', 'Legend Entries (Series)')}</div>
          <div className="sd-select-data-toolbar">
            <button type="button" onClick={() => editSeries(null)}><PlusIcon /> {T('add', 'Add')}</button>
            <button type="button" onClick={() => editSeries(Number(data.selected))}><EditIcon /> {T('editLabel', 'Edit')}</button>
            <button type="button" onClick={() => { const index = Number(data.selected ?? 0); if (index >= series.length) return; update('series', series.filter((_, i) => i !== index)); update('selected', Math.max(0, index - 1)); }}><RemoveIcon /> {T('remove', 'Remove')}</button>
            <button type="button" className="sd-move" aria-label={T('moveUp', 'Move Up')} onClick={() => move(-1)}><span className="sd-caret sd-caret-up" /></button>
            <button type="button" className="sd-move" aria-label={T('moveDown', 'Move Down')} onClick={() => move(1)}><span className="sd-caret sd-caret-down" /></button>
          </div>
          <div className="sd-select-data-list" role="listbox" aria-label={T('legendEntries', 'Legend Entries (Series)')}>
            {series.map((item, index) => (
              <div key={`${item.name}-${index}`} role="option" aria-selected={index === Number(data.selected)} className={`sd-select-data-item${index === Number(data.selected) ? ' selected' : ''}`} onClick={() => select(index)}>
                {seriesLabel(designer, item)}
              </div>
            ))}
          </div>
        </div>
        <div className="sd-select-data-panel">
          <div className="sd-select-data-panel-title">{T('categoryAxisLabels', 'Horizontal (Category) Axis Labels')}</div>
          <div className="sd-select-data-toolbar">
            <button type="button" onClick={editCategories}><EditIcon /> {T('editLabel', 'Edit')}</button>
          </div>
          <div className="sd-select-data-list" role="listbox" aria-label={T('categoryAxisLabels', 'Horizontal (Category) Axis Labels')}>
            {(data.categories ?? []).map((item, index) => (
              <div key={`${item}-${index}`} className="sd-select-data-item">{item}</div>
            ))}
          </div>
        </div>
      </div>
      <button type="button" className="gc-dialog-secondary sd-hidden-empty" onClick={hiddenAndEmpty}>{T('hiddenAndEmptyCells', 'Hidden and Empty Cells')}</button>
    </div>
  );
}

/** Hidden and Empty Cell Settings body (the trial's sub-dialog). */
export function HiddenEmptyCellsBody({ data, update }: { data: Record<string, unknown>; update: (path: string, value: unknown) => void }): React.ReactElement {
  const blanks = Number(data.blanks ?? 0);
  const radio = (value: number, label: string): React.ReactElement => (
    <label className="sd-radio-row">
      <input type="radio" name="sd-blanks" checked={blanks === value} onChange={() => update('blanks', value)} />
      <span>{label}</span>
    </label>
  );
  const check = (key: string, label: string): React.ReactElement => (
    <label className="sd-check-row">
      <input type="checkbox" checked={data[key] === true} onChange={(event) => update(key, event.target.checked)} />
      <span>{label}</span>
    </label>
  );
  return (
    <div className="sd-hidden-empty-body">
      <div className="sd-hidden-empty-line">
        <span className="sd-hidden-empty-caption">{T('showEmptyCellAs', 'Show empty cell as:')}</span>
        <div className="sd-hidden-empty-radios">
          {radio(0, T('gaps', 'Gaps'))}
          {radio(1, T('zero', 'Zero'))}
          {radio(2, T('connectDataPoints', 'Connect data points with line'))}
        </div>
      </div>
      {check('naAsBlank', T('showNaAsEmpty', 'Show #N/A as an empty cell'))}
      {check('hidden', T('showHiddenData', 'Show data in hidden rows and columns'))}
    </div>
  );
}

const PlusIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" fill="none" stroke="#5b9bd5" /><path d="M8 4.5V11.5M4.5 8H11.5" stroke="#5b9bd5" strokeWidth="1.6" /></svg>
);
const EditIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 12.5L10 4.5L12.5 7L4.5 15H2Z" fill="#5b9bd5" /><path d="M11 3.5L13.5 6L14.5 5L12 2.5Z" fill="#2e6da4" /></svg>
);
const RemoveIcon = (): React.ReactElement => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3L13 13M13 3L3 13" stroke="#c00000" strokeWidth="1.8" /></svg>
);

/** `$B$2:$E$2` / `Sheet1!$B$2:$E$2` -> { row, col, rowCount, colCount, sheet } or null. */
function refBounds(ref: string): { sheet?: string; row: number; col: number; rowCount: number; colCount: number } | null {
  const match = /^(?:(?:'([^']+)'|([^!]+))!)?\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)$/.exec(String(ref ?? '').replace(/^=/, '').trim());
  if (!match) return null;
  const column = (letters: string): number => { let value = 0; for (const ch of letters) value = value * 26 + (ch.charCodeAt(0) - 64); return value - 1; };
  const c1 = column(match[3]);
  const c2 = column(match[5]);
  const r1 = Number(match[4]) - 1;
  const r2 = Number(match[6]) - 1;
  return { sheet: match[1] ?? match[2], row: Math.min(r1, r2), col: Math.min(c1, c2), rowCount: Math.abs(r2 - r1) + 1, colCount: Math.abs(c2 - c1) + 1 };
}

function sheetOf(designer: Designer, name?: string): GC.Spread.Sheets.Worksheet | null {
  return name ? designer.getWorkbook().getSheetFromName(name) ?? designer.getWorkbook().getActiveSheet() : designer.getWorkbook().getActiveSheet();
}

/** Texts of one row/column of a range (the lists the trial paints). */
function readRangeTexts(designer: Designer, ref: string): string[] {
  const bounds = refBounds(ref);
  const sheet = bounds && sheetOf(designer, bounds.sheet);
  if (!bounds || !sheet) return [];
  const out: string[] = [];
  if (bounds.rowCount === 1) for (let c = bounds.col; c < bounds.col + bounds.colCount; c++) out.push(String(sheet.getValue(bounds.row, c) ?? ''));
  else for (let r = bounds.row; r < bounds.row + bounds.rowCount; r++) out.push(String(sheet.getValue(r, bounds.col) ?? ''));
  return out;
}

/** The data rectangle the chart plots (the union of the series and the category range). */
function dataBounds(designer: Designer, data: SelectDataDraft): { sheet: GC.Spread.Sheets.Worksheet; row: number; col: number; rowCount: number; colCount: number } | null {
  const ranges = [data.range, ...((data.series ?? []).map((item) => item.values)), data.categoryRange];
  for (const ref of ranges) {
    const bounds = refBounds(ref);
    if (!bounds) continue;
    const sheet = sheetOf(designer, bounds.sheet);
    if (!sheet) continue;
    const category = refBounds(data.categoryRange);
    const firstRow = category ? Math.min(category.row, bounds.row) : bounds.row;
    const firstCol = category ? Math.min(category.col, bounds.col) : bounds.col;
    const lastRow = Math.max(firstRow, bounds.row + bounds.rowCount - 1, ...((data.series ?? []).map((item) => { const b = refBounds(item.values); return b ? b.row + b.rowCount - 1 : firstRow; })));
    const lastCol = Math.max(firstCol, bounds.col + bounds.colCount - 1, ...((data.series ?? []).map((item) => { const b = refBounds(item.values); return b ? b.col + b.colCount - 1 : firstCol; })));
    return { sheet, row: firstRow, col: firstCol, rowCount: lastRow - firstRow + 1, colCount: lastCol - firstCol + 1 };
  }
  return null;
}

/** Series after the orientation flip: columns become the series, rows the categories (or back). */
function flippedSeries(designer: Designer, data: SelectDataDraft): SelectDataSeriesDraft[] {
  const bounds = dataBounds(designer, data);
  if (!bounds) return data.series ?? [];
  const rowsFirst = data.rowsAsSeries !== false;
  const out: SelectDataSeriesDraft[] = [];
  const { sheet, row, col, rowCount, colCount } = bounds;
  const prefix = `${sheet.name()}!`;
  if (rowsFirst) for (let c = col + 1; c < col + colCount; c++) out.push({ name: `${prefix}${A1(row, c)}`, values: columnRange(prefix, row + 1, c, rowCount - 1) });
  else for (let r = row + 1; r < row + rowCount; r++) out.push({ name: `${prefix}${A1(r, col)}`, values: rowRange(prefix, r, col + 1, colCount - 1) });
  return out;
}

function flippedCategories(designer: Designer, data: SelectDataDraft): string[] {
  const bounds = dataBounds(designer, data);
  if (!bounds) return data.categories ?? [];
  const rowsFirst = data.rowsAsSeries !== false;
  const { sheet, row, col, rowCount, colCount } = bounds;
  const out: string[] = [];
  if (rowsFirst) for (let r = row + 1; r < row + rowCount; r++) out.push(String(sheet.getValue(r, col) ?? ''));
  else for (let c = col + 1; c < col + colCount; c++) out.push(String(sheet.getValue(row, c) ?? ''));
  return out;
}

const columnRange = (prefix: string, row: number, col: number, count: number): string => `${prefix}${A1(row, col)}:${A1(row + count - 1, col)}`;
const rowRange = (prefix: string, row: number, col: number, count: number): string => `${prefix}${A1(row, col)}:${A1(row, col + count - 1)}`;

/** The draft the dialog starts from, read through the public chart API. */
export function selectDataDraft(designer: Designer, chartName: string): SelectDataDraft {
  const sheet = designer.getWorkbook().getActiveSheet();
  const chart = chartsOf(sheet).get(chartName);
  const raw = String((chart as { dataRange?: () => string } | undefined)?.dataRange?.() ?? '');
  const list = ((chart as { series: () => { get: (index?: number) => unknown } }).series().get() ?? []) as Array<{ name?: string; values?: string; xValues?: string; yValues?: string }>;
  const items = Array.isArray(list) ? list : [list];
  const series = items.map((item) => ({ name: String(item.name ?? ''), values: String(item.values ?? item.yValues ?? '') }));
  const categoryRange = String(items[0]?.xValues ?? (raw ? headOfRange(raw) : ''));
  return {
    chartName,
    range: raw ? (raw.startsWith('=') ? raw : `=${raw}`) : '',
    rowsAsSeries: series.length > 0 && isRowSeries(items[0], raw),
    series,
    categoryRange,
    categories: readRangeTexts(designer, categoryRange),
    selected: 0,
  };
}

/** `Data!$A$1:$F$5` minus the category corner → the series run direction. */
function headOfRange(range: string): string {
  const bounds = refBounds(range);
  if (!bounds) return '';
  const prefix = bounds.sheet ? `${bounds.sheet}!` : '';
  return bounds.rowCount >= bounds.colCount ? `${prefix}${A1(bounds.row, bounds.col)}:${A1(bounds.row, bounds.col + bounds.colCount - 1)}` : `${prefix}${A1(bounds.row, bounds.col)}:${A1(bounds.row + bounds.rowCount - 1, bounds.col)}`;
}

function isRowSeries(item: { xValues?: string; yValues?: string; values?: string } | undefined, range: string): boolean {
  const values = refBounds(item?.yValues ?? item?.values ?? '');
  if (!values) return true;
  const rowSeries = values.rowCount === 1;
  void range;
  return rowSeries;
}

/** OK: write the draft back through the public API. */
export function applySelectData(designer: Designer, data: SelectDataDraft): void {
  const sheet = designer.getWorkbook().getActiveSheet();
  const chart = chartsOf(sheet).get(data.chartName);
  if (!chart) return;
  const range = String(data.range ?? '').trim().replace(/^=/, '');
  if (range) (chart as { dataRange: (value: string) => unknown }).dataRange(range);
  const host = (chart as { series: () => { get: () => unknown[]; remove: (index: number) => void; add: (value: unknown) => void } }).series();
  const current = host.get() ?? [];
  for (let i = current.length - 1; i >= 0; i--) host.remove(i);
  host.add((data.series ?? []).map((item) => ({ name: item.name, values: item.values, xValues: data.categoryRange })));
  designer.invalidate();
}
