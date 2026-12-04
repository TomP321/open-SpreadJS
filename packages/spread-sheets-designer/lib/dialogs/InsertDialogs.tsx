/* TASK 68 dialog bodies: Barcode (common fields + per-type options),
 * Move Chart and Insert Slicer.
 * All artwork here is drawn by us (plain SVG paths). */
import React, { type FC } from 'react';
import { Button, Checkbox, Divider, Flex, Input, Typography, theme } from 'antd';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { TemplateCheckbox } from './TemplateCheckbox.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import { HyperlinkPlaceList } from './HyperlinkPlaceList.tsx';
import { PageSetupSpinner } from './PageSetupSpinner.tsx';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { PAPER_ITEMS } from '../page-setup.ts';
import { definedNames } from '../defined-names.ts';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';

/** TASK 149 (probe6-hlink, official): the "Or select a place in this document:" picker of the
 *  hyperlink dialog — group captions plus the sheet list under "Cell Reference" and the defined
 *  names under "Defined Names"; a sheet click writes `<name>!A1` into the reference field. */
export interface HyperlinkPlaceBodyProps { designer: Designer; update: (path: string | undefined, value: unknown) => void }

export const HyperlinkPlaceBody: FC<HyperlinkPlaceBodyProps> = ({ designer, update }) => {
  const wb = designer.getWorkbook();
  const sheets = Array.from({ length: wb.getSheetCount() }, (_, i) => wb.getSheet(i));
  const names = definedNames(wb).filter((entry) => !entry.readOnly && entry.name);
  const quote = (name: string): string => (/^[A-Za-z_][\w.]*$/.test(name) ? name : `'${name.replace(/'/g, "''")}'`);
  const select = (reference: string) => update('reference', reference);
  return <Flex vertical gap="small">
    <div className="gc-dialog-label">{T('orSelectAPlace', 'Or select a place in this document:')}</div>
    <HyperlinkPlaceList label={T('cellReferenceGroup', 'Cell Reference')}
      places={sheets.map((sheet) => ({ id: sheet.name(), label: sheet.name(), reference: `${quote(sheet.name())}!A1` }))}
      onSelect={select} />
    <HyperlinkPlaceList label={T('definedNamesGroup', 'Defined Names')}
      places={names.map((entry) => ({ id: String(entry.id), label: entry.name, reference: `=${entry.name}` }))}
      onSelect={select} />
  </Flex>;
};

type BarcodeField = [label: string, path: string, editor: 'text' | 'number' | 'color' | 'combo', options?: string[]];
const barcodeTypeItems = ['QRCODE', 'EAN13', 'EAN8', 'CODABAR', 'CODE39', 'CODE93', 'CODE128', 'GS1_128', 'CODE49', 'PDF417', 'DATAMATRIX'];
const barcodeQrOptions: BarcodeField[] = [
  ['Error Correction Level', 'errorLevel', 'combo', ['L', 'M', 'Q', 'H']],
  ['Model', 'model', 'combo', ['1', '2']],
  ['Version', 'version', 'combo', ['auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10']],
  ['Mask', 'mask', 'combo', ['auto', '0', '1', '2', '3', '4', '5', '6', '7']],
];
const barcodeLineOptions: BarcodeField[] = [
  ['Connection', 'connection', 'combo', ['false', 'true']],
  ['Connection No', 'connectionNo', 'number'],
  ['CharCode', 'charCode', 'text'],
  ['Charset', 'charset', 'combo', ['UTF-8', 'ISO-8859-1', 'ASCII', 'Shift-JIS', 'GB2312']],
  ['Show Label', 'showLabel', 'combo', ['false', 'true']],
  ['Label Position', 'labelPosition', 'combo', ['Top', 'Bottom', 'Left', 'Right']],
  ['Add On', 'addOn', 'text'],
  ['Add On Label Position', 'addOnLabelPosition', 'combo', ['Top', 'Bottom']],
  ['Text Align', 'textAlign', 'combo', ['Left', 'Center', 'Right']],
];

interface BarcodeFieldRowProps {
  field: BarcodeField;
  data: DialogData;
  update: (path: string, value: unknown) => void;
}

const BarcodeFieldRow: React.FC<BarcodeFieldRowProps> = ({ field: [label, path, kind, options], data, update }) => {
  const value = String(data[path] ?? '');
  const change = (next: string) => update(path, next);
  const { token } = theme.useToken();
  let editor: React.ReactNode;
  switch (kind) {
    case 'combo':
      editor = <DialogCombo className="gc-barcode-combo" ariaLabel={label} value={value}
        options={(options ?? []).map((option) => ({ text: option, value: option }))} onChange={(next) => change(String(next))} />;
      break;
    case 'color':
      editor = <Input size="small" className="gc-barcode-input" aria-label={label} value={value}
        suffix={<span aria-hidden="true" style={{ background: value || 'transparent', width: token.controlHeightXS,
          height: token.controlHeightXS, border: `1px solid ${token.colorBorder}` }} />}
        onChange={(event) => change(event.target.value)} />;
      break;
    default:
      editor = <Input size="small" className="gc-barcode-input" type={kind === 'number' ? 'number' : 'text'}
        aria-label={label} value={value} onChange={(event) => change(event.target.value)} />;
  }
  return <div className="gc-dialog-column-set gc-barcode-row">
    <span className="gc-dialog-label">{T(uiKey(label), label)}</span>
    {editor}
  </div>;
};

/** Barcode dialog: the trial's nine common fields; the type-specific options
 *  only appear once a Barcode Type is selected (like the trial, which keeps
 *  the option groups hidden in its template until the combo has a value). */
export interface BarcodeBodyProps { data: DialogData; update: (path: string, value: unknown) => void }

export const BarcodeBody: FC<BarcodeBodyProps> = ({ data, update }) => {
  const render = (field: BarcodeField) => <BarcodeFieldRow key={field[1]} field={field} data={data} update={update} />;
  const type = String(data.barcodeType ?? '');
  const isQr = type === 'QRCODE' || type === 'DATAMATRIX';
  return <div className="gc-barcode-body">
    {render(['Location Reference', 'location', 'text'])}
    <div className="gc-barcode-columns">
      <div className="gc-barcode-column">
        {render(['Value', 'value', 'text'])}
        {render(['Color', 'color', 'color'])}
        {render(['Quiet Zone Left', 'quietLeft', 'number'])}
        {render(['Quiet Zone Top', 'quietTop', 'number'])}
      </div>
      <div className="gc-barcode-column">
        <div className="gc-dialog-column-set gc-barcode-row">
          <span className="gc-dialog-label">{T('barcodeType', 'Barcode Type')}</span>
          <DialogCombo className="gc-barcode-combo gc-barcode-type" ariaLabel="Barcode Type" value={type} options={[{ text: '', value: '' }, ...barcodeTypeItems.map((item) => ({ text: item, value: item }))]} onChange={(next) => update('barcodeType', String(next))} />
        </div>
        {render(['Background Color', 'backColor', 'color'])}
        {render(['Quiet Zone Right', 'quietRight', 'number'])}
        {render(['Quiet Zone Bottom', 'quietBottom', 'number'])}
      </div>
    </div>
    {type && <TemplateGroupBox className="gc-dialog-groupbox gc-barcode-options" label={T('barcodeOptions', 'Barcode Options')}>
      <div className="gc-barcode-columns">
        <div className="gc-barcode-column">{(isQr ? barcodeQrOptions.slice(0, 2) : barcodeLineOptions.slice(0, 2)).map(render)}</div>
        <div className="gc-barcode-column">{(isQr ? barcodeQrOptions.slice(2) : barcodeLineOptions.slice(2, 4)).map(render)}</div>
      </div>
      {!isQr && <div className="gc-barcode-columns">
        <div className="gc-barcode-column">{barcodeLineOptions.slice(4, 7).map(render)}</div>
        <div className="gc-barcode-column">{barcodeLineOptions.slice(7).map(render)}</div>
      </div>}
    </TemplateGroupBox>}
  </div>;
};

/**
 * Move Chart dialog body (TASK 68): the trial offers "New sheet:" with a name
 * editor and "Object in:" with the sheet dropdown; the thumbnails are our own
 * SVGs. Data: { mode, newSheetName, sheetName, sheets, chartSheet }.
 */
export interface MoveChartBodyProps { data: DialogData; update: (path: string, value: unknown) => void }

export const MoveChartBody: FC<MoveChartBodyProps> = ({ data, update }) => {
  const mode = String(data.mode ?? 'object');
  const { token } = theme.useToken();
  return <CustomRadioGroup className="gc-move-chart-body" name="gc-move-chart-mode">
    <div className="gc-move-chart-option">
      <svg className="gc-move-chart-thumb" style={{ width: token.controlHeight, height: token.controlHeight }} viewBox="0 0 36 30" aria-hidden="true">
        <rect x="4" y="1" width="28" height="20" fill={token.colorBgContainer} stroke={token.colorBorder} />
        <rect x="8" y="12" width="4" height="6" fill={token.colorPrimary} />
        <rect x="15" y="8" width="4" height="10" fill={token.colorSuccess} />
        <rect x="22" y="10" width="4" height="8" fill={token.colorPrimary} />
        <path d="M1 22h34v7H1z" fill={token.colorBgContainer} stroke={token.colorBorder} />
      </svg>
      <TemplateRadio className="gc-radio" checked={mode === 'new'} label={T('newSheet', 'New sheet:')} onSelect={() => update('mode', 'new')} />
      <Input size="small" className="gc-move-chart-name" type="text" aria-label={T('newSheetName', 'New sheet name')} disabled={mode !== 'new'} value={String(data.newSheetName ?? '')} onChange={(event) => update('newSheetName', event.target.value)} />
    </div>
    <div className="gc-move-chart-option">
      <svg className="gc-move-chart-thumb" style={{ width: token.controlHeight, height: token.controlHeight }} viewBox="0 0 36 30" aria-hidden="true">
        <rect x="2" y="2" width="32" height="26" fill={token.colorBgContainer} stroke={token.colorBorder} />
        <path d="M2 9h32M2 16h32M2 23h32M12 2v26M22 2v26" stroke={token.colorBorderSecondary} />
        <rect x="8" y="6" width="18" height="13" fill={token.colorBgContainer} stroke={token.colorBorder} />
        <rect x="11" y="12" width="3" height="5" fill={token.colorPrimary} />
        <rect x="16" y="9" width="3" height="8" fill={token.colorSuccess} />
        <rect x="21" y="11" width="3" height="6" fill={token.colorPrimary} />
      </svg>
      <TemplateRadio className="gc-radio" checked={mode !== 'new'} onSelect={() => update('mode', 'object')} label={T('objectIn', 'Object in:')} />
      <DialogCombo className="gc-move-chart-sheet" ariaLabel="Object in" disabled={mode === 'new'} value={String(data.sheetName ?? '')} options={((data.sheets as string[]) ?? []).map((name) => ({ text: name, value: name }))} onChange={(next) => update('sheetName', String(next))} />
    </div>
  </CustomRadioGroup>;
};

/**
 * Insert Slicer dialog body (TASK 68): the trial lists the pivot-table fields
 * that can get a slicer; the list stays empty (like the trial) when the sheet
 * has none. Data: { fields: [{ id, pivot, field, checked }] }.
 */
export interface SlicerFieldListProps { data: DialogData; update: (path: string, value: unknown) => void }

export const SlicerFieldList: FC<SlicerFieldListProps> = ({ data, update }) => {
  const fields = (data.fields as { id: string; pivot: string; field: string; checked?: boolean }[]) ?? [];
  const { token } = theme.useToken();
  return <Flex vertical gap="small" className="gc-slicer-field-list" role="listbox" aria-label={T('slicerFields', 'Slicer fields')}
    style={{ background: token.colorBgContainer, padding: token.paddingSM, maxHeight: token.controlHeight * 12,
      overflowY: 'auto', border: `${token.lineWidth}px solid ${token.colorBorder}`, borderRadius: token.borderRadius }}>
    {fields.map((item, index) => (
      <Checkbox key={item.id} className="gc-template-checkbox" aria-label={item.field} checked={!!item.checked}
        skipGroup onChange={(event) => {
          const next = fields.map((row, i) => (i === index ? { ...row, checked: event.target.checked } : row));
          update('fields', next);
        }}>{item.field}</Checkbox>
    ))}
  </Flex>;
};

/** Page Setup: orientation, scaling, paper size, quality and first-page draft. */
export interface PageSetupPageProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageSetupPage: FC<PageSetupPageProps> = ({ data, ctx, update }) => {
  const draft = (data.draft ?? {}) as Record<string, unknown>;
  const scaling = String(draft.scaling ?? 'adjust');
  return <div className="gc-page-setup-page">
    <Typography.Text strong>{T('orientation', 'Orientation')}</Typography.Text>
    <CustomRadioGroup className="gc-ps-orientation" name="gc-ps-orientation">
      <TemplateRadio label={T('portrait', 'Portrait')} checked={Number(draft.orientation) !== 2} onSelect={() => update('draft.orientation', 1)} />
      <TemplateRadio label={T('landscape', 'Landscape')} checked={Number(draft.orientation) === 2} onSelect={() => update('draft.orientation', 2)} />
    </CustomRadioGroup>
    <Typography.Text strong>{T('scaling', 'Scaling')}</Typography.Text>
    <div className="gc-ps-scaling">
      <CustomRadioGroup className="gc-ps-scaling-radios">
        <TemplateRadio className="gc-ps-adjust-radio" label={T('adjustTo', 'Adjust to:')} checked={scaling === 'adjust'} onSelect={() => update('draft.scaling', 'adjust')} />
        <TemplateRadio className="gc-ps-fit-radio" label={T('fitTo', 'Fit to:')} checked={scaling === 'fit'} onSelect={() => update('draft.scaling', 'fit')} />
      </CustomRadioGroup>
      <div className="gc-ps-scaling-fields">
        <div className="gc-ps-scale-row gc-ps-adjust-row">
          <PageSetupSpinner className="gc-ps-spin-adjust" ariaLabel={T('normalSize', '% normal size')} value={Number(draft.adjust ?? 100)} onChange={(v) => { update('draft.adjust', v); update('draft.scaling', 'adjust'); }} max={400} />
          <span className="gc-ps-spin-text">{T('normalSize', '% normal size')}</span>
        </div>
        <div className="gc-ps-scale-row gc-ps-fit-row">
          <PageSetupSpinner className="gc-ps-spin-wide" ariaLabel={T('pageWide', 'page wide')} value={Number(draft.fitWide ?? 1)} disabled={scaling !== 'fit'} onChange={(v) => { update('draft.fitWide', v); update('draft.scaling', 'fit'); }} max={9999} />
          <span className="gc-ps-spin-text">{T('pagesWideBy', 'page(s) wide by')}</span>
          <PageSetupSpinner className="gc-ps-spin-tall" ariaLabel={T('tall', 'tall')} value={Number(draft.fitTall ?? 1)} disabled={scaling !== 'fit'} onChange={(v) => { update('draft.fitTall', v); update('draft.scaling', 'fit'); }} max={9999} />
          <span className="gc-ps-spin-text">{T('tall', 'tall')}</span>
        </div>
      </div>
    </div>
    <Divider />
    <div className="gc-ps-row gc-ps-paper-row">
      <span className="gc-ps-label-text">{T('paperSize', 'Paper size:')}</span>
      <DialogCombo className="gc-page-size" ariaLabel={T('paperSize', 'Paper size:')} value={String(draft.paperName ?? 'Letter')} options={PAPER_ITEMS.map((item) => ({ text: item.text, value: item.text }))} onChange={(next) => update('draft.paperName', String(next))} />
    </div>
    <div className="gc-ps-row gc-ps-quality-row">
      <span className="gc-ps-label-text">{T('printQuality', 'Print quality:')}</span>
      <PageSetupSpinner className="gc-ps-spin-quality" ariaLabel={T('printQuality', 'Print quality:')} value={Number(draft.quality ?? 2)} onChange={(v) => update('draft.quality', v)} />
    </div>
    <div className="gc-ps-row gc-ps-first-row">
      <span className="gc-ps-label-text">{T('firstPageNumber', 'First page number:')}</span>
      <PageSetupSpinner className="gc-ps-spin-first" ariaLabel={T('firstPageNumber', 'First page number:')} value={Number(draft.firstPage ?? 1)} freeText={{ text: String(draft.firstPage ?? 'Auto'), onText: (t) => update('draft.firstPage', t) }} onChange={(v) => update('draft.firstPage', String(v))} />
    </div>
    <div className="gc-page-preview-row"><Button className="gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</Button></div>
  </div>;
};

/** Margins tab: six quarter-step margin fields, page preview and centering options. */
export interface PageMarginsProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageMargins: FC<PageMarginsProps> = ({ data, ctx, update }) => {
  const draft = (data.draft ?? {}) as Record<string, Record<string, number>> & Record<string, unknown>;
  const { token } = theme.useToken();
  const margin = (key: string): number => Number(draft.margins?.[key] ?? 0);
  const field = (key: string, label: string): React.ReactElement => (
    <div className="gc-margin-field" key={key}><span className="gc-margin-label">{psLabel(label)}</span>
      <PageSetupSpinner className="gc-ps-spin-margin" ariaLabel={psLabel(label)} step={0.25} value={margin(key)} onChange={(v) => update(`draft.margins.${key}`, v)} />
    </div>
  );
  return <div className="gc-page-margins">
    <div className="gc-ps-margins-fields">
      {field('top', 'Top:')}
      {field('header', 'Header:')}
      {field('left', 'Left:')}
      {field('right', 'Right:')}
      {field('bottom', 'Bottom:')}
      {field('footer', 'Footer:')}
    </div>
    <svg className="gc-margin-preview" viewBox="0 0 92 127" width={token.controlHeight * 3} height={token.controlHeight * 4} aria-hidden="true">
      <rect x="0.5" y="0.5" width="91" height="126" fill={token.colorBgContainer} stroke={token.colorText} />
      <rect x="6.5" y="17.5" width="80" height="92" fill="none" stroke={token.colorBorder} />
      <path d="M6.5 33.5h80M6.5 41.5h80M6.5 49.5h80M6.5 57.5h80M6.5 65.5h80M6.5 73.5h80M6.5 81.5h80M6.5 89.5h80M6.5 97.5h80M26.5 33.5v64M46.5 33.5v64M66.5 33.5v64" stroke={token.colorBorderSecondary} />
    </svg>
    <Typography.Text strong>{T('centerOnPage', 'Center on page')}</Typography.Text>
    <TemplateCheckbox className="gc-ps-check gc-ps-center-h" label={T('horizontally', 'Horizontally')} checked={!!draft.centerH} onChange={(v) => update('draft.centerH', v)} />
    <TemplateCheckbox className="gc-ps-check gc-ps-center-v" label={T('vertically', 'Vertically')} checked={!!draft.centerV} onChange={(v) => update('draft.centerV', v)} />
    <div className="gc-page-preview-row"><Button className="gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</Button></div>
  </div>;
};

/* TASK 149 (it enum, page-setup Pagina/Margini/Foglio tabs): the Page Setup field captions and
 * check-box labels are dialog resources (transcribed from the trial) — `?lang=it` translates them. */
const PS_LABELS: Record<string, string> = {
  'Top:': 'marginTop', 'Header:': 'header', 'Left:': 'marginLeft', 'Right:': 'marginRight', 'Bottom:': 'marginBottom', 'Footer:': 'footer',
  'Print area:': 'printArea', 'Rows to repeat at top:': 'rowsToRepeatAtTop', 'Columns to repeat at left:': 'columnsToRepeatAtLeft',
  'Horizontally': 'horizontally', 'Vertically': 'vertically', 'Gridlines': 'gridlines', 'Show borders': 'showBorders',
  'Black and white': 'blackAndWhite', 'Row and column headings': 'rowAndColumnHeadings',
  'Different odd and even pages': 'differentOddAndEvenPages', 'Different first page': 'differentFirstPage',
};
const psLabel = (label: string): string => T(PS_LABELS[label] ?? label, label);

/** TASK 149 (probe7/probe8-page, official): the trial's Header:/Footer: preset list. A preset's
 *  display label is the comma-joined human text ("Confidential,12/1/2026,Page 1"); picking it
 *  writes the print tokens — 1 segment -> center, 2 -> center+right, 3 -> left+center+right.
 *  "Page 1" -> `Page &P`, "Page 1 of ?" -> `Page &P of &N`, the active sheet name -> `&A`,
 *  "Workbook" -> `&F`, today (M/D/YYYY) -> `&D`. */
export function hfPresets(sheetName: string, dateLabel: string): { label: string; left: string; center: string; right: string }[] {
  return [
    { label: '(none)', left: '', center: '', right: '' },
    { label: 'Page 1', left: '', center: 'Page &P', right: '' },
    { label: 'Page 1 of ?', left: '', center: 'Page &P of &N', right: '' },
    { label: sheetName, left: '', center: '&A', right: '' },
    { label: `Confidential,${dateLabel},Page 1`, left: 'Confidential', center: '&D', right: 'Page &P' },
    { label: 'Workbook', left: '', center: '&F', right: '' },
    { label: `${sheetName},Page 1`, left: '', center: '&A', right: 'Page &P' },
    { label: `${sheetName},Confidential,Page 1`, left: '&A', center: 'Confidential', right: 'Page &P' },
    { label: 'Workbook,Page 1', left: '', center: '&F', right: 'Page &P' },
    { label: `Page 1,${sheetName}`, left: '', center: 'Page &P', right: '&A' },
    { label: `Page 1,${dateLabel}`, left: '', center: 'Page &P', right: '&D' },
    { label: `Prepared by ${dateLabel},Page 1`, left: '', center: 'Prepared by &D', right: 'Page &P' },
  ];
}

/** TASK 149 (enum-it/page-setup Header: preset labels, official): the trial formats the preset
 *  date label with the workbook culture's short date pattern (en-US: 12/1/2026, it-it: 01/12/2026). */
/** TASK 149 (ex/page-hf crash probe): the &F workbook name read must tolerate both shapes —
 *  the official exposes no `Workbook.name()` (it comes from `options().name`), ours a `name` property. */
function workbookName(wb: unknown): string {
  const w = wb as { name?: unknown; options?: () => { name?: string } };
  if (typeof w?.options === 'function') { const n = w.options()?.name; if (typeof n === 'string' && n) return n; }
  if (typeof w?.name === 'string') return w.name;
  if (typeof w?.name === 'function') { try { return String((w.name as () => string)()); } catch { return ''; } }
  return '';
}

interface CultureGc { Spread?: { Common?: { CultureManager?: { culture?: () => string; cultureInfo?: (name: string) => { DateTimeFormat?: { shortDatePattern?: string } } } } } }
export function cultureDateLabel(gc: unknown, date: Date): string {
  const manager = (gc as CultureGc | undefined)?.Spread?.Common?.CultureManager;
  let pattern = 'M/d/yyyy';
  try { pattern = manager?.cultureInfo?.(manager?.culture?.() ?? 'en-US')?.DateTimeFormat?.shortDatePattern ?? pattern; } catch { /* default pattern */ }
  return pattern
    .replace(/yyyy/g, String(date.getFullYear()))
    .replace(/MM/g, String(date.getMonth() + 1).padStart(2, '0'))
    .replace(/M/g, String(date.getMonth() + 1))
    .replace(/dd/g, String(date.getDate()).padStart(2, '0'))
    .replace(/d/g, String(date.getDate()));
}
/** Header/Footer tab: preset selection, previews, custom editor and page-specific options. */
export interface PageHeaderFooterProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageHeaderFooter: FC<PageHeaderFooterProps> = ({ data, ctx, update }) => {
  const draft = (data.draft ?? {}) as Record<string, Record<string, string>> & Record<string, unknown>;
  const wb = ctx.designer.getWorkbook();
  const sheetName = wb.getActiveSheet().name();
  const now = new Date();
  const dateLabel = cultureDateLabel((ctx.designer as unknown as { gc?: unknown }).gc, now);
  const presets = hfPresets(sheetName, dateLabel);
  const decode = (text: string): string => String(text ?? '')
    .replace(/&P/g, '1').replace(/&N/g, '?').replace(/&A/g, sheetName).replace(/&F/g, workbookName(wb) || 'Workbook').replace(/&D/g, dateLabel);
  const hfText = (side: 'header' | 'footer'): string => [draft[side]?.left, draft[side]?.center, draft[side]?.right].filter(Boolean).map(decode).join('  ');
  const box = (side: 'header' | 'footer'): React.ReactElement => (
    <div className={`gc-hf-preview gc-hf-preview-${side}`} key={side}>
      <span className="gc-hf-preview-left">{decode(draft[side]?.left ?? '')}</span>
      <span className="gc-hf-preview-center">{decode(draft[side]?.center ?? '')}</span>
      <span className="gc-hf-preview-right">{decode(draft[side]?.right ?? '')}</span>
    </div>
  );
  const combo = (side: 'header' | 'footer'): React.ReactElement => {
    const current = draft[side] ?? { left: '', center: '', right: '' };
    const match = presets.find((preset) => preset.left === (current.left ?? '') && preset.center === (current.center ?? '') && preset.right === (current.right ?? ''));
    const value = match ? match.label : (hfText(side) ? 'custom' : '(none)');
    const options = match ? presets.map((preset) => ({ text: preset.label, value: preset.label })) : [{ text: T('custom2', 'custom'), value: 'custom' }, ...presets.map((preset) => ({ text: preset.label, value: preset.label }))];
    return <DialogCombo className={`gc-hf-select gc-hf-${side}-select`} ariaLabel={side === 'header' ? T('header', 'Header:') : T('footer', 'Footer:')} value={value} options={options}
      onChange={(next) => {
        const preset = presets.find((item) => item.label === String(next));
        if (preset) update(`draft.${side}`, { left: preset.left, center: preset.center, right: preset.right });
        else if (String(next) === 'none') update(`draft.${side}`, { left: '', center: '', right: '' });
      }} />;
  };
  const custom = (side: 'header' | 'footer') => (): void => {
    ctx.designer.showCustomHeaderFooter(side, { ...(draft[side] ?? {}) }, (values) => update(`draft.${side}`, values));
  };
  return <div className="gc-page-hf">
    {box('header')}
    <div className="gc-ps-label-text gc-hf-header-label">{T('header', 'Header:')}</div>
    {combo('header')}
    <div className="gc-hf-button-row">
      <Button onClick={custom('header')}>{T('customHeader', 'Custom Header...')}</Button>
      <Button onClick={custom('footer')}>{T('customFooter', 'Custom Footer...')}</Button>
    </div>
    <div className="gc-ps-label-text gc-hf-footer-label">{T('footer', 'Footer:')}</div>
    {combo('footer')}
    {box('footer')}
    <div className="gc-hf-checks">
      <TemplateCheckbox className="gc-ps-check gc-hf-check-odd" label={T('differentOddAndEvenPages', 'Different odd and even pages')} checked={!!draft.differentOddAndEvenPages} onChange={(v) => update('draft.differentOddAndEvenPages', v)} />
      <TemplateCheckbox className="gc-ps-check gc-hf-check-first" label={T('differentFirstPage', 'Different first page')} checked={!!draft.differentFirstPage} onChange={(v) => update('draft.differentFirstPage', v)} />
    </div>
    <div className="gc-page-preview-row"><Button className="gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</Button></div>
  </div>;
};

/** Sheet tab: print ranges, repeat titles, print options and page order. */
export interface PageSheetTabProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageSheetTab: FC<PageSheetTabProps> = ({ data, ctx, update }) => {
  const draft = (data.draft ?? {}) as Record<string, unknown>;
  const { token } = theme.useToken();
  const pickRow = (path: string, label: string): React.ReactElement => (
    <div className={`gc-sheet-pick gc-sheet-pick-${String(path.split('.')[1])}`} key={path}>
      <span className="gc-ps-label-text">{psLabel(label)}</span>
      <Input size="small" className="gc-page-range-input" aria-label={psLabel(label)} value={String(draft[path.split('.')[1]] ?? '')} onChange={(event) => update(path, event.target.value)} />
      <RangePickerTrigger className="gc-page-range-pick" tabIndex={0} data-dialog-default-enter onKeyDown={(event) => { if (event.key === ' ') event.preventDefault(); }} aria-label={psLabel(label)} title={psLabel(label)} onClick={() => {
        const range = ctx.designer.getWorkbook().getActiveSheet().getSelections?.()?.find(Boolean);
        if (range) update(path, `${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`);
      }} />
    </div>
  );
  const orderIcon = (horizontal: boolean): React.ReactElement => (
    <svg className="gc-page-order-icon" style={{ width: token.controlHeight * 2, height: token.controlHeight }} viewBox="0 0 44 24" aria-hidden="true">
      {[2, 17, 32].map((x) => <g key={x}><rect x={x} y="2" width="10" height="20" fill={token.colorBgContainer} stroke={token.colorBorder} />{[6, 10, 14, 18].map((y) => <path key={y} d={`M${x} ${y}h10`} stroke={token.colorBorderSecondary} />)}</g>)}
      {horizontal
        ? <path d="M8 8v8h24" fill="none" stroke={token.colorPrimary} strokeWidth="2" />
        : <path d="M7 6v12M7 6h0" fill="none" stroke={token.colorPrimary} strokeWidth="2" />}
      <path d={horizontal ? 'M28 14l4 2-4 2z' : 'M7 4l3 4H4z'} fill={token.colorPrimary} />
    </svg>
  );
  return <div className="gc-page-sheet">
    <div className="gc-sheet-pick gc-sheet-print-area">
      <span className="gc-ps-label-text">{T('printArea', 'Print area:')}</span>
      <Input size="small" className="gc-page-range-input" aria-label={T('printArea', 'Print area:')} value={String(draft.printArea ?? '')} onChange={(event) => update('draft.printArea', event.target.value)} />
      <RangePickerTrigger className="gc-page-range-pick" tabIndex={0} data-dialog-default-enter onKeyDown={(event) => { if (event.key === ' ') event.preventDefault(); }} aria-label={T('printArea', 'Print area:')} title={T('printArea', 'Print area:')} onClick={() => {
        const range = ctx.designer.getWorkbook().getActiveSheet().getSelections?.()?.find(Boolean);
        if (range) update('draft.printArea', `${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`);
      }} />
    </div>
    <Typography.Text strong>{T('printTitles', 'Print titles')}</Typography.Text>
    {pickRow('draft.repeatRows', 'Rows to repeat at top:')}
    {pickRow('draft.repeatColumns', 'Columns to repeat at left:')}
    <Typography.Text strong>{T('print', 'Print')}</Typography.Text>
    <div className="gc-sheet-checks">
      <TemplateCheckbox className="gc-ps-check gc-sheet-check" label={T('gridlines', 'Gridlines')} checked={!!draft.printGridlines} onChange={(v) => update('draft.printGridlines', v)} />
      <TemplateCheckbox className="gc-ps-check gc-sheet-check" label={T('showBorders', 'Show borders')} checked={!!draft.showBorder} onChange={(v) => update('draft.showBorder', v)} />
      <TemplateCheckbox className="gc-ps-check gc-sheet-check" label={T('blackAndWhite', 'Black and white')} checked={!!draft.blackAndWhite} onChange={(v) => update('draft.blackAndWhite', v)} />
      <TemplateCheckbox className="gc-ps-check gc-sheet-check" label={T('rowAndColumnHeadings', 'Row and column headings')} checked={!!draft.headings} onChange={(v) => update('draft.headings', v)} />
    </div>
    <Typography.Text strong>{T('pageOrder', 'Page order')}</Typography.Text>
    <CustomRadioGroup className="gc-ps-order">
      <TemplateRadio className="gc-ps-order-radio" label={T('downThenOver', 'Down, then over')} checked={Number(draft.pageOrder) !== 2} onSelect={() => update('draft.pageOrder', 1)} />
      <TemplateRadio className="gc-ps-order-radio" label={T('overThenDown', 'Over, then down')} checked={Number(draft.pageOrder) === 2} onSelect={() => update('draft.pageOrder', 2)} />
    </CustomRadioGroup>
    {orderIcon(Number(draft.pageOrder) === 2)}
    <div className="gc-page-preview-row"><Button className="gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</Button></div>
  </div>;
};
