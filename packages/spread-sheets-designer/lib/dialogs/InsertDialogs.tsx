/* TASK 68 dialog bodies: the small custom controls the trial uses in the
 * Create/camera/sparkline/barcode dialogs (range-picker button), the Barcode
 * dialog (common fields + per-type options), Move Chart and Insert Slicer.
 * All artwork here is drawn by us (plain SVG paths). */
import React from 'react';
import { CustomCheckbox, CustomRadio, CustomRadioGroup, CustomSelect, TrialSpinner } from './custom-widgets.tsx';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { PAPER_ITEMS } from '../page-setup.ts';
import { definedNames } from '../defined-names.ts';
import { T } from './t.ts';
import { resolveText, uiKey } from '../resolve.ts';

/** The trial's range-picker button: captures the current sheet selection into the field. */
export function RangePickButton({ component, data, ctx, update }: {
  component: { bindingPath?: string; placeholder?: string; ariaLabel?: string };
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}): React.ReactElement {
  const pick = (): void => {
    const sheet = ctx.designer.getWorkbook().getActiveSheet();
    const range = sheet.getSelections?.()?.find(Boolean);
    if (!range) return;
    const name = (col: number): string => {
      let label = '';
      for (let n = col; n >= 0; n = Math.floor(n / 26) - 1) label = String.fromCharCode(65 + (n % 26)) + label;
      return label;
    };
    const endCol = range.col + Math.max(0, range.colCount) - 1;
    const endRow = range.row + Math.max(0, range.rowCount) - 1;
    const reference = range.row === endRow && range.col === endCol
      ? `${name(range.col)}${range.row + 1}`
      : `${name(range.col)}${range.row + 1}:${name(endCol)}${endRow + 1}`;
    update(component.bindingPath, reference);
    void data;
  };
  // TASK 148 (real-event DOM probe on the trial): the Create Table range editor's button carries
  // the DIALOG TITLE as its accessible name (`aria-label="Create Table"`); the template passes it
  // through `placeholder` so only that dialog's picker is named.
  return (
    <div role="button" tabIndex={0} className="gc-range-pick-button" title={T('cellRange', 'Cell range')}
      aria-label={(component.ariaLabel ?? component.placeholder) ? resolveText(String(component.ariaLabel ?? component.placeholder), ctx.designer.resources) || undefined : undefined} onClick={pick}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <rect x="1" y="2" width="14" height="12" rx="1" fill="#dfeaf7" stroke="#4f81bd" />
        <path d="M1 6h14M6 6v8M1 10h5M11 2v12" stroke="#4f81bd" strokeWidth="0.8" />
        <path d="M8 7l5 2-2 .6.9 1.8-.9.5-.9-1.8L8 11z" fill="#202020" stroke="#fff" strokeWidth="0.5" />
      </svg>
    </div>
  );
}

/** TASK 149 (probe6-hlink, official): the "Or select a place in this document:" picker of the
 *  hyperlink dialog — group captions plus the sheet list under "Cell Reference" and the defined
 *  names under "Defined Names"; a sheet click writes `<name>!A1` into the reference field. */
export function HyperlinkPlaceBody({ designer, update }: { designer: Designer; update: (path: string | undefined, value: unknown) => void }): React.ReactElement {
  const wb = designer.getWorkbook();
  const sheets = Array.from({ length: wb.getSheetCount() }, (_, i) => wb.getSheet(i));
  const names = definedNames(wb).filter((entry) => !entry.readOnly && entry.name);
  const quote = (name: string): string => (/^[A-Za-z_][\w.]*$/.test(name) ? name : `'${name.replace(/'/g, "''")}'`);
  const group = (label: string): React.ReactElement => <div className="gc-dialog-label gc-hyperlink-place-group">{label}</div>;
  return <div className="gc-hyperlink-place">
    <div className="gc-dialog-label">{T('orSelectAPlace', 'Or select a place in this document:')}</div>
    {group(T('cellReferenceGroup', 'Cell Reference'))}
    <div role="listbox" className="gc-hyperlink-place-list">
      {sheets.map((s) => <div key={s.name()} role="option" aria-label={s.name()} className="gc-dialog-list-item"
        onClick={() => update('reference', `${quote(s.name())}!A1`)}>{s.name()}</div>)}
    </div>
    {group(T('definedNamesGroup', 'Defined Names'))}
    <div role="listbox" className="gc-hyperlink-place-list">
      {names.map((entry) => <div key={entry.id} role="option" aria-label={entry.name} className="gc-dialog-list-item"
        onClick={() => update('reference', `=${entry.name}`)}>{entry.name}</div>)}
    </div>
  </div>;
}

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

const field = (data: DialogData, update: (path: string, value: unknown) => void) => ([label, path, kind, options]: BarcodeField): React.ReactElement => (
  <div className="gc-dialog-column-set gc-barcode-row" key={path}>
    {/* TASK 122: the field captions follow the loaded language package (`dialogs.<uiKey>`). */}
    <span className="gc-dialog-label">{T(uiKey(label), label)}</span>
    {kind === 'combo'
      ? <CustomSelect className="gc-dialog-select" ariaLabel={label} value={String(data[path] ?? '')} options={(options ?? []).map((option) => ({ text: option, value: option }))} onChange={(next) => update(path, String(next))} />
      : kind === 'number'
        ? <input className="gc-dialog-input" type="number" aria-label={label} value={String(data[path] ?? '')} onChange={(event) => update(path, event.target.value)} />
        : kind === 'color'
          ? <span className="gc-dialog-color gc-barcode-color"><input className="gc-dialog-input" aria-label={label} value={String(data[path] ?? '')} onChange={(event) => update(path, event.target.value)} /><span className="gc-barcode-color-swatch" style={{ background: String(data[path] || 'transparent') }} /></span>
          : <input className="gc-dialog-input" aria-label={label} value={String(data[path] ?? '')} onChange={(event) => update(path, event.target.value)} />}
  </div>
);

/** Barcode dialog: the trial's nine common fields; the type-specific options
 *  only appear once a Barcode Type is selected (like the trial, which keeps
 *  the option groups hidden in its template until the combo has a value). */
export function BarcodeBody({ data, update }: { data: DialogData; update: (path: string, value: unknown) => void }): React.ReactElement {
  const render = field(data, update);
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
          <CustomSelect className="gc-dialog-select gc-barcode-type" ariaLabel="Barcode Type" value={type} options={[{ text: '', value: '' }, ...barcodeTypeItems.map((item) => ({ text: item, value: item }))]} onChange={(next) => update('barcodeType', String(next))} />
        </div>
        {render(['Background Color', 'backColor', 'color'])}
        {render(['Quiet Zone Right', 'quietRight', 'number'])}
        {render(['Quiet Zone Bottom', 'quietBottom', 'number'])}
      </div>
    </div>
    {type && <fieldset className="gc-dialog-groupbox gc-barcode-options"><legend>{T('barcodeOptions', 'Barcode Options')}</legend>
      <div className="gc-barcode-columns">
        <div className="gc-barcode-column">{(isQr ? barcodeQrOptions.slice(0, 2) : barcodeLineOptions.slice(0, 2)).map(render)}</div>
        <div className="gc-barcode-column">{(isQr ? barcodeQrOptions.slice(2) : barcodeLineOptions.slice(2, 4)).map(render)}</div>
      </div>
      {!isQr && <div className="gc-barcode-columns">
        <div className="gc-barcode-column">{barcodeLineOptions.slice(4, 7).map(render)}</div>
        <div className="gc-barcode-column">{barcodeLineOptions.slice(7).map(render)}</div>
      </div>}
    </fieldset>}
  </div>;
}

/**
 * Move Chart dialog body (TASK 68): the trial offers "New sheet:" with a name
 * editor and "Object in:" with the sheet dropdown; the thumbnails are our own
 * SVGs. Data: { mode, newSheetName, sheetName, sheets, chartSheet }.
 */
export function MoveChartBody({ data, update }: { data: DialogData; update: (path: string, value: unknown) => void }): React.ReactElement {
  const mode = String(data.mode ?? 'object');
  return <div className="gc-move-chart-body">
    <div className="gc-move-chart-option">
      <svg className="gc-move-chart-thumb" viewBox="0 0 36 30" aria-hidden="true">
        <rect x="4" y="1" width="28" height="20" fill="#fff" stroke="#9a9a9a" />
        <rect x="8" y="12" width="4" height="6" fill="#5b9bd5" />
        <rect x="15" y="8" width="4" height="10" fill="#70ad47" />
        <rect x="22" y="10" width="4" height="8" fill="#5b9bd5" />
        <path d="M1 22h34v7H1z" fill="#fff" stroke="#9a9a9a" />
      </svg>
      <label className="gc-dialog-radio gc-radio">
        <input type="radio" name="gc-move-chart-mode" checked={mode === 'new'} onChange={() => update('mode', 'new')} />
        <span>{T('newSheet', 'New sheet:')}</span>
      </label>
      <input className="gc-dialog-input gc-move-chart-name" type="text" aria-label={T('newSheetName', 'New sheet name')} disabled={mode !== 'new'} value={String(data.newSheetName ?? '')} onChange={(event) => update('newSheetName', event.target.value)} />
    </div>
    <div className="gc-move-chart-option">
      <svg className="gc-move-chart-thumb" viewBox="0 0 36 30" aria-hidden="true">
        <rect x="2" y="2" width="32" height="26" fill="#fff" stroke="#9a9a9a" />
        <path d="M2 9h32M2 16h32M2 23h32M12 2v26M22 2v26" stroke="#d0d0d0" />
        <rect x="8" y="6" width="18" height="13" fill="#fff" stroke="#9a9a9a" />
        <rect x="11" y="12" width="3" height="5" fill="#5b9bd5" />
        <rect x="16" y="9" width="3" height="8" fill="#70ad47" />
        <rect x="21" y="11" width="3" height="6" fill="#5b9bd5" />
      </svg>
      <CustomRadio className="gc-radio" checked={mode !== 'new'} onChange={() => update('mode', 'object')} label={T('objectIn', 'Object in:')} />
      <CustomSelect className="gc-dialog-select gc-move-chart-sheet" ariaLabel="Object in" disabled={mode === 'new'} value={String(data.sheetName ?? '')} options={((data.sheets as string[]) ?? []).map((name) => ({ text: name, value: name }))} onChange={(next) => update('sheetName', String(next))} />
    </div>
  </div>;
}

/**
 * Insert Slicer dialog body (TASK 68): the trial lists the pivot-table fields
 * that can get a slicer; the list stays empty (like the trial) when the sheet
 * has none. Data: { fields: [{ id, pivot, field, checked }] }.
 */
export function SlicerFieldList({ data, update }: { data: DialogData; update: (path: string, value: unknown) => void }): React.ReactElement {
  const fields = (data.fields as { id: string; pivot: string; field: string; checked?: boolean }[]) ?? [];
  return <div className="gc-slicer-field-list" role="listbox" aria-label={T('slicerFields', 'Slicer fields')}>
    {fields.map((item, index) => (
      <label key={item.id} className="gc-dialog-checkbox gc-slicer-field">
        <input type="checkbox" checked={!!item.checked} onChange={(event) => {
          const next = fields.map((row, i) => (i === index ? { ...row, checked: event.target.checked } : row));
          update('fields', next);
        }} />
        <span>{item.field}</span>
      </label>
    ))}
  </div>;
}

/**
 * Page Setup ▸ Page tab (TASK 68; TASK 152 rebuild). The trial's DOM (`.probe/t152/domp-official.json`
 * `pageSetup`) is a stack of label-lines and column sets — an Orientation radiogroup with 26x26 icon
 * items, an Adjust-to/Fit-to radiogroup next to three `div.gc-spinner` fields, a separator, the
 * Paper-size combo (420x24), the Print-quality and First-page-number spinners and a 115x26 Print
 * Preview — every one of them at a dialog-relative coordinate we reproduce in CSS.
 */
export function PageSetupPage({ data, ctx, update }: {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}): React.ReactElement {
  const draft = (data.draft ?? {}) as Record<string, unknown>;
  const scaling = String(draft.scaling ?? 'adjust');
  const orient = (kind: 'portrait' | 'landscape'): React.ReactElement => (
    <div className={`gc-radio-item-wrap${(kind === 'portrait') === (Number(draft.orientation) !== 2) ? ' gc-radio-item-selected' : ''}`}>
      {/* TASK 152 (battery pageSetup tab0): the trial's orientation radios are the standard native
       * `input.gc-radio-button` 16x14 transparent-skin (the 4645+ rules live under .gc-custom-radio,
       * so the item carries that class too — bare <input> fell back to the 13x13 UA control). */}
      <div className="gc-radio-item-container"><div className="gc-radio-item gc-custom-radio">
        <span className={`gc-radio-icon ${kind}-icon`} aria-hidden="true">
          <svg viewBox="0 0 17 15" width="17" height="15"><rect x="3" y="0.5" width="10" height="14" fill="#ffffff" stroke="#7a7a7a" />{kind === 'landscape' && <rect x="0.5" y="2.5" width="13" height="10" fill="#ffffff" stroke="#7a7a7a" />}</svg>
        </span>
        <input type="radio" className="gc-radio-button" tabIndex={0} name="gc-ps-orientation" aria-label={T(kind, kind === 'portrait' ? 'Portrait' : 'Landscape')}
          checked={(kind === 'portrait') === (Number(draft.orientation) !== 2)} onChange={() => update('draft.orientation', kind === 'portrait' ? 1 : 2)} />
        <label className="gc-radio-text">{T(kind, kind === 'portrait' ? 'Portrait' : 'Landscape')}</label>
      </div></div>
    </div>
  );
  return <div className="gc-page-setup-page">
    <fieldset className="gc-designer-labelLine gc-ps-label"><legend className="gc-designer-labelLine-text">{T('orientation', 'Orientation')}</legend></fieldset>
    <CustomRadioGroup className="gc-ps-orientation">
      {orient('portrait')}
      {orient('landscape')}
    </CustomRadioGroup>
    <fieldset className="gc-designer-labelLine gc-ps-label"><legend className="gc-designer-labelLine-text">{T('scaling', 'Scaling')}</legend></fieldset>
    <div className="gc-ps-scaling">
      <CustomRadioGroup className="gc-ps-scaling-radios">
        <CustomRadio className="gc-ps-adjust-radio" label={T('adjustTo', 'Adjust to:')} checked={scaling === 'adjust'} onChange={() => update('draft.scaling', 'adjust')} />
        <CustomRadio className="gc-ps-fit-radio" label={T('fitTo', 'Fit to:')} checked={scaling === 'fit'} onChange={() => update('draft.scaling', 'fit')} />
      </CustomRadioGroup>
      <div className="gc-ps-scaling-fields">
        <div className="gc-ps-scale-row gc-ps-adjust-row">
          <TrialSpinner className="gc-ps-spin-adjust" ariaLabel={T('normalSize', '% normal size')} value={Number(draft.adjust ?? 100)} onChange={(v) => { update('draft.adjust', v); update('draft.scaling', 'adjust'); }} max={400} />
          <span className="gc-ps-spin-text">{T('normalSize', '% normal size')}</span>
        </div>
        <div className="gc-ps-scale-row gc-ps-fit-row">
          <TrialSpinner className="gc-ps-spin-wide" ariaLabel={T('pageWide', 'page wide')} value={Number(draft.fitWide ?? 1)} disabled={scaling !== 'fit'} onChange={(v) => { update('draft.fitWide', v); update('draft.scaling', 'fit'); }} max={9999} />
          <span className="gc-ps-spin-text">{T('pagesWideBy', 'page(s) wide by')}</span>
          <TrialSpinner className="gc-ps-spin-tall" ariaLabel={T('tall', 'tall')} value={Number(draft.fitTall ?? 1)} disabled={scaling !== 'fit'} onChange={(v) => { update('draft.fitTall', v); update('draft.scaling', 'fit'); }} max={9999} />
          <span className="gc-ps-spin-text">{T('tall', 'tall')}</span>
        </div>
      </div>
    </div>
    <fieldset className="gc-designer-labelLine gc-ps-separator"><legend className="gc-designer-labelLine-text">&nbsp;</legend></fieldset>
    <div className="gc-ps-row gc-ps-paper-row">
      <span className="gc-ps-label-text">{T('paperSize', 'Paper size:')}</span>
      <CustomSelect className="gc-dialog-select gc-page-size" ariaLabel={T('paperSize', 'Paper size:')} value={String(draft.paperName ?? 'Letter')} options={PAPER_ITEMS.map((item) => ({ text: item.text, value: item.text }))} onChange={(next) => update('draft.paperName', String(next))} />
    </div>
    <div className="gc-ps-row gc-ps-quality-row">
      <span className="gc-ps-label-text">{T('printQuality', 'Print quality:')}</span>
      <TrialSpinner className="gc-ps-spin-quality" ariaLabel={T('printQuality', 'Print quality:')} value={Number(draft.quality ?? 2)} onChange={(v) => update('draft.quality', v)} />
    </div>
    <div className="gc-ps-row gc-ps-first-row">
      <span className="gc-ps-label-text">{T('firstPageNumber', 'First page number:')}</span>
      <TrialSpinner className="gc-ps-spin-first" ariaLabel={T('firstPageNumber', 'First page number:')} value={Number(draft.firstPage ?? 1)} freeText={{ text: String(draft.firstPage ?? 'Auto'), onText: (t) => update('draft.firstPage', t) }} onChange={(v) => update('draft.firstPage', String(v))} />
    </div>
    <div className="gc-page-preview-row"><button type="button" className="gc-dialog-secondary gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</button></div>
  </div>;
}

/** Margins tab (TASK 68; TASK 152 rebuild): the trial places six 55-wide label+spinner fields
 *  around a 92x127 page previewer (`.probe/t152/domp-official.json` `psTab1`), then the
 *  "Center on page" label-line, two role=checkbox rows and the Print Preview button. */
export function PageMargins({ data, ctx, update }: {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}): React.ReactElement {
  const draft = (data.draft ?? {}) as Record<string, Record<string, number>> & Record<string, unknown>;
  const margin = (key: string): number => Number(draft.margins?.[key] ?? 0);
  const field = (key: string, label: string): React.ReactElement => (
    <div className="gc-margin-field" key={key}><span className="gc-margin-label">{psLabel(label)}</span>
      <TrialSpinner className="gc-ps-spin-margin" ariaLabel={psLabel(label)} step={0.25} value={margin(key)} onChange={(v) => update(`draft.margins.${key}`, v)} />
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
    <svg className="gc-margin-preview" viewBox="0 0 92 127" width="92" height="127" aria-hidden="true">
      <rect x="0.5" y="0.5" width="91" height="126" fill="#fff" stroke="#1f1f1f" />
      <rect x="6.5" y="17.5" width="80" height="92" fill="none" stroke="#b5b5b5" />
      <path d="M6.5 33.5h80M6.5 41.5h80M6.5 49.5h80M6.5 57.5h80M6.5 65.5h80M6.5 73.5h80M6.5 81.5h80M6.5 89.5h80M6.5 97.5h80M26.5 33.5v64M46.5 33.5v64M66.5 33.5v64" stroke="#d5d5d5" />
    </svg>
    <fieldset className="gc-designer-labelLine gc-ps-label gc-ps-center-label"><legend className="gc-designer-labelLine-text">{T('centerOnPage', 'Center on page')}</legend></fieldset>
    <CustomCheckbox className="gc-ps-check gc-ps-center-h" tabStop label={T('horizontally', 'Horizontally')} checked={!!draft.centerH} onChange={(v) => update('draft.centerH', v)} />
    <CustomCheckbox className="gc-ps-check gc-ps-center-v" tabStop label={T('vertically', 'Vertically')} checked={!!draft.centerV} onChange={(v) => update('draft.centerV', v)} />
    <div className="gc-page-preview-row"><button type="button" className="gc-dialog-secondary gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</button></div>
  </div>;
}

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
/** Header/Footer tab (TASK 68; TASK 152 rebuild): one 506x60 previewer under the top edge, the
 *  "Header:" label + 504x24 combo, the two 130x26 Custom buttons, the "Footer:" label + combo and
 *  the two role=checkbox rows (`psTab2`). */
export function PageHeaderFooter({ data, ctx, update }: {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}): React.ReactElement {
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
    return <CustomSelect className={`gc-dialog-select gc-hf-select gc-hf-${side}-select`} ariaLabel={side === 'header' ? T('header', 'Header:') : T('footer', 'Footer:')} value={value} options={options}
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
      <button type="button" className="gc-dialog-secondary" onClick={custom('header')}>{T('customHeader', 'Custom Header...')}</button>
      <button type="button" className="gc-dialog-secondary" onClick={custom('footer')}>{T('customFooter', 'Custom Footer...')}</button>
    </div>
    <div className="gc-ps-label-text gc-hf-footer-label">{T('footer', 'Footer:')}</div>
    {combo('footer')}
    {box('footer')}
    <div className="gc-hf-checks">
      <CustomCheckbox className="gc-ps-check gc-hf-check-odd" tabStop label={T('differentOddAndEvenPages', 'Different odd and even pages')} checked={!!draft.differentOddAndEvenPages} onChange={(v) => update('draft.differentOddAndEvenPages', v)} />
      <CustomCheckbox className="gc-ps-check gc-hf-check-first" tabStop label={T('differentFirstPage', 'Different first page')} checked={!!draft.differentFirstPage} onChange={(v) => update('draft.differentFirstPage', v)} />
    </div>
    <div className="gc-page-preview-row"><button type="button" className="gc-dialog-secondary gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</button></div>
  </div>;
}

/** Sheet tab (TASK 68; TASK 152 rebuild): the trial's rows are bare `input.range-input` fields
 *  (394x16 / 320x16, borderless) with 22x22 picker buttons sharing the row's accessible name,
 *  three label-lines ("Print titles", "Print", "Page order"), four role=checkbox rows on a 20px
 *  pitch and the Down-then-over radiogroup (`psTab3`). */
export function PageSheetTab({ data, ctx, update }: {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}): React.ReactElement {
  const draft = (data.draft ?? {}) as Record<string, unknown>;
  const pickRow = (path: string, label: string): React.ReactElement => (
    <div className={`gc-sheet-pick gc-sheet-pick-${String(path.split('.')[1])}`} key={path}>
      <span className="gc-ps-label-text">{psLabel(label)}</span>
      <input className="range-input" aria-label={psLabel(label)} value={String(draft[path.split('.')[1]] ?? '')} onChange={(event) => update(path, event.target.value)} />
      <span className="gc-designer-range-select-button" role="button" tabIndex={0} aria-label={psLabel(label)} title={psLabel(label)} onClick={() => {
        const range = ctx.designer.getWorkbook().getActiveSheet().getSelections?.()?.find(Boolean);
        if (range) update(path, `${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`);
      }}>
        <span aria-hidden="true"><svg width="14" height="12" viewBox="0 0 14 12"><rect x="0.5" y="0.5" width="13" height="11" fill="#ffffff" stroke="#666666" /><path d="M0.5 3.5h13M4.5 3.5v8" stroke="#666666" strokeWidth="0.8" fill="none" /></svg></span>
      </span>
    </div>
  );
  const orderIcon = (horizontal: boolean): React.ReactElement => (
    <svg className="gc-page-order-icon" viewBox="0 0 44 24" aria-hidden="true">
      {[2, 17, 32].map((x) => <g key={x}><rect x={x} y="2" width="10" height="20" fill="#fff" stroke="#9a9a9a" />{[6, 10, 14, 18].map((y) => <path key={y} d={`M${x} ${y}h10`} stroke="#d5d5d5" />)}</g>)}
      {horizontal
        ? <path d="M8 8v8h24" fill="none" stroke="#2e8b87" strokeWidth="2" />
        : <path d="M7 6v12M7 6h0" fill="none" stroke="#2e8b87" strokeWidth="2" />}
      <path d={horizontal ? 'M28 14l4 2-4 2z' : 'M7 4l3 4H4z'} fill="#2e8b87" />
    </svg>
  );
  return <div className="gc-page-sheet">
    <div className="gc-sheet-pick gc-sheet-print-area">
      <span className="gc-ps-label-text">{T('printArea', 'Print area:')}</span>
      <input className="range-input" aria-label={T('printArea', 'Print area:')} value={String(draft.printArea ?? '')} onChange={(event) => update('draft.printArea', event.target.value)} />
      <span className="gc-designer-range-select-button" role="button" tabIndex={0} aria-label={T('printArea', 'Print area:')} title={T('printArea', 'Print area:')} onClick={() => {
        const range = ctx.designer.getWorkbook().getActiveSheet().getSelections?.()?.find(Boolean);
        if (range) update('draft.printArea', `${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`);
      }}>
        <span aria-hidden="true"><svg width="14" height="12" viewBox="0 0 14 12"><rect x="0.5" y="0.5" width="13" height="11" fill="#ffffff" stroke="#666666" /><path d="M0.5 3.5h13M4.5 3.5v8" stroke="#666666" strokeWidth="0.8" fill="none" /></svg></span>
      </span>
    </div>
    <fieldset className="gc-designer-labelLine gc-ps-label"><legend className="gc-designer-labelLine-text">{T('printTitles', 'Print titles')}</legend></fieldset>
    {pickRow('draft.repeatRows', 'Rows to repeat at top:')}
    {pickRow('draft.repeatColumns', 'Columns to repeat at left:')}
    <fieldset className="gc-designer-labelLine gc-ps-label"><legend className="gc-designer-labelLine-text">{T('print', 'Print')}</legend></fieldset>
    <div className="gc-sheet-checks">
      <CustomCheckbox className="gc-ps-check gc-sheet-check" tabStop label={T('gridlines', 'Gridlines')} checked={!!draft.printGridlines} onChange={(v) => update('draft.printGridlines', v)} />
      <CustomCheckbox className="gc-ps-check gc-sheet-check" tabStop label={T('showBorders', 'Show borders')} checked={!!draft.showBorder} onChange={(v) => update('draft.showBorder', v)} />
      <CustomCheckbox className="gc-ps-check gc-sheet-check" tabStop label={T('blackAndWhite', 'Black and white')} checked={!!draft.blackAndWhite} onChange={(v) => update('draft.blackAndWhite', v)} />
      <CustomCheckbox className="gc-ps-check gc-sheet-check" tabStop label={T('rowAndColumnHeadings', 'Row and column headings')} checked={!!draft.headings} onChange={(v) => update('draft.headings', v)} />
    </div>
    <fieldset className="gc-designer-labelLine gc-ps-label"><legend className="gc-designer-labelLine-text">{T('pageOrder', 'Page order')}</legend></fieldset>
    <CustomRadioGroup className="gc-ps-order">
      <CustomRadio className="gc-ps-order-radio" label={T('downThenOver', 'Down, then over')} checked={Number(draft.pageOrder) !== 2} onChange={() => update('draft.pageOrder', 1)} />
      <CustomRadio className="gc-ps-order-radio" label={T('overThenDown', 'Over, then down')} checked={Number(draft.pageOrder) === 2} onChange={() => update('draft.pageOrder', 2)} />
    </CustomRadioGroup>
    {orderIcon(Number(draft.pageOrder) === 2)}
    <div className="gc-page-preview-row"><button type="button" className="gc-dialog-secondary gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</button></div>
  </div>;
}
