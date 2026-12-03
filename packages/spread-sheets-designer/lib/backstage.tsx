import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';
import { DesignerIcon } from './icons.tsx';
import { confirmNewWorkbook, openSpreadJsFile, importWorkbook, exportWorkbook, saveWorkbookFile } from './designer-file.ts';
import { printPreviewApiOf, printInfoOf, type PrintPreviewPageModel, type PrintPreviewRun } from './core-internals.ts';
import { PAPER_ITEMS } from './page-setup.ts';
import { showPageSetup } from './designer-print.ts';

/* Backstage -------------------------------------------------------------- */

/** One `gc-designer-backstage.*` resource string with an English fallback. */
type Bs = (key: string, fallback: string) => string;

const OPEN_FLAGS = [
  ['incrementalLoading', 'Incremental Loading'],
  ['lazyLoad', 'Lazy Load'],
  ['includeStyles', 'Include Styles'],
  ['includeFormulas', 'Include Formulas'],
  ['fullCalculation', 'Full Calculation'],
  ['includeUnusedStyles', 'Include Unused Styles'],
  ['incrementalCalculation', 'Incremental Calculation'],
  ['calcOnDemand', 'Calc on Demand'],
  ['dynamicReferences', 'Dynamic References'],
] as const;

const SAVE_FLAGS = [
  ['includeStyles', 'Include Styles'],
  ['includeFormulas', 'Include Formulas'],
  ['includeUnusedNames', 'Include Unused Names'],
  ['saveAsView', 'Save as View'],
  ['includeAutoMergedCells', 'Include Auto Merged Cells'],
  ['includeCalcModelCache', 'Include Calc Model Cache'],
  ['saveR1C1Formula', 'Save the R1C1 Formula'],
  ['includeBindingSource', 'Include Binding Source'],
  ['includeEmptyRegionCells', 'Include Empty Region Cells'],
  ['includePivotCache', 'Save external source pivotCache'],
] as const;

const IMPORT_EXCEL_FLAGS = [
  ['incrementalLoad', 'Incremental Load'],
  ['lazyLoad', 'Lazy Load'],
  ['includeStyles', 'Include Styles'],
  ['includeFormulas', 'Include Formulas'],
  ['fullCalculation', 'Full Calculation'],
  ['includeUnusedStyles', 'Include Unused Styles'],
  ['incrementalCalculation', 'Incremental Calculation'],
  ['calcOnDemand', 'Calc on Demand'],
  ['dynamicReferences', 'Dynamic References'],
  ['convertSheetTableToDataTable', 'Convert Sheet Tables To Data Tables'],
  ['frozenRowsAsColumnHeaders', 'Frozen Rows as Column Headers'],
  ['frozenColumnsAsRowHeaders', 'Frozen Columns as Row Headers'],
] as const;

const EXPORT_EXCEL_FLAGS = [
  ['includeStyles', 'Include Styles'],
  ['includeFormulas', 'Include Formulas'],
  ['includeUnusedNames', 'Include Unused Names'],
  ['saveAsView', 'Save as View'],
  ['includeBindingSource', 'Include Binding Source'],
  ['includeEmptyRegionCells', 'Include Empty Region Cells'],
  ['includeAutoMergedCells', 'Include Auto Merged Cells'],
  ['includeLosslessEditing', 'Include Lossless Editing Content'],
  ['rowHeadersAsFrozenColumns', 'Row Headers as Frozen Columns'],
  ['columnHeadersAsFrozenRows', 'Column Headers as Frozen Rows'],
] as const;

/** Defaults observed on the official backstage (TASK 108 black-box pass). */
const DEFAULT_FLAGS: Record<string, Record<string, boolean>> = {
  open: { includeStyles: true, includeFormulas: true, includeUnusedStyles: true },
  save: { includeStyles: true, includeFormulas: true },
  importExcel: { includeStyles: true, includeFormulas: true, includeUnusedStyles: true },
  exportExcel: { includeStyles: true, includeFormulas: true },
};

function Flags({ items, value, onChange, bs, disabledKeys }: {
  items: readonly (readonly [string, string])[];
  value: Record<string, boolean>;
  onChange: (next: Record<string, boolean>) => void;
  bs: Bs;
  disabledKeys?: readonly string[];
}): React.ReactElement {
  // The official pages group the boxes with wider gaps after each cluster
  // (TASK 108 screenshots); reproduce the clusters with an extra top margin.
  const gaps = new Set([2, 5]);
  return (
    <div className="gc-designer-backstage-flags">
      {items.map(([key, fallback], index) => (
        <label key={key} className={`gc-designer-backstage-check${gaps.has(index) ? ' group-start' : ''}`}>
          <input
            type="checkbox"
            checked={value[key] ?? false}
            disabled={disabledKeys?.includes(key)}
            ref={disabledKeys?.includes(key) ? (input) => { if (input) input.indeterminate = true; } : undefined}
            onChange={() => onChange({ ...value, [key]: !(value[key] ?? false) })}
          />
          <span>{bs(`flag.${key}`, fallback)}</span>
        </label>
      ))}
    </div>
  );
}

function BigAction({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }): React.ReactElement {
  return (
    <button type="button" className="gc-designer-backstage-big" onClick={onClick}>
      <span className="gc-designer-backstage-big-icon"><DesignerIcon className={icon} size={34} /></span>
      <span className="gc-designer-backstage-big-label">{label}</span>
    </button>
  );
}

function FormatList({ items, value, onChange }: {
  items: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
}): React.ReactElement {
  return (
    <div className="gc-designer-backstage-formats" role="radiogroup">
      {items.map((item) => (
        <div
          key={item.key}
          role="radio"
          aria-checked={value === item.key}
          className={`gc-designer-backstage-format${value === item.key ? ' selected' : ''}`}
          onClick={() => onChange(item.key)}
        >
          {item.label}
        </div>
      ))}
    </div>
  );
}

/** The backstage settings dropdowns (Print page): icon + title/sub + caret. */
function SettingSelect({ icon, text, sub, items, value, onChange, width = 218 }: {
  icon: React.ReactNode;
  text: string;
  sub?: string;
  items: { key: string; text: string; sub?: string }[];
  value: string;
  onChange: (key: string) => void;
  width?: number;
}): React.ReactElement {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent): void => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const selected = items.find((item) => item.key === value);
  return (
    <div className="gc-designer-backstage-select" ref={ref} style={{ width }}>
      <button type="button" className="gc-designer-backstage-select-button" onClick={() => setOpen(!open)}>
        <span className="gc-designer-backstage-select-icon">{icon}</span>
        <span className="gc-designer-backstage-select-text">
          <span className="gc-designer-backstage-select-title">{text}</span>
          {(sub ?? selected?.sub) !== undefined && <span className="gc-designer-backstage-select-sub">{sub ?? selected?.sub}</span>}
        </span>
        <span className="gc-designer-backstage-select-caret" />
      </button>
      {open && (
        <div className="gc-designer-backstage-select-menu">
          {items.map((item) => (
            <div
              key={item.key}
              role="menuitemradio"
              aria-checked={item.key === value}
              className={`gc-designer-backstage-select-item${item.key === value ? ' selected' : ''}`}
              onClick={() => { onChange(item.key); setOpen(false); }}
            >
              <span className="gc-designer-backstage-select-title">{item.text}</span>
              {item.sub && <span className="gc-designer-backstage-select-sub">{item.sub}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** The official CSV import shows the row delimiter as the literal `\r\n`;
 *  turn such escapes back into real characters before handing them to IO. */
function unescapeDelimiters(value: string): string {
  return value.replace(/\\r/g, '\r').replace(/\\n/g, '\n');
}

function NumberSpin({ value, onChange, label }: { value: string; onChange: (value: string) => void; label?: string }): React.ReactElement {
  return (
    <span className="gc-designer-backstage-spin">
      {label && <span>{label}</span>}
      <input type="number" min={1} value={value} onChange={(event) => onChange(event.target.value)} />
    </span>
  );
}

/* Print preview ------------------------------------------------------------ */

interface PreviewPage { sheet: PrintPreviewRun['sheet']; page: PrintPreviewPageModel; images: Record<string, HTMLImageElement> }

function PrintPreviewPane({ d, scope, from, to, tick, ofLabel }: { scope: string; from: string; to: string; tick: number; ofLabel: string; d: ReturnType<typeof useDesigner> }): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ pages: PreviewPage[]; index: number }>({ pages: [], index: 1 });
  const api = printPreviewApiOf(d.gc);
  useEffect(() => {
    let alive = true;
    void (async () => {
      if (!api) { setState({ pages: [], index: 1 }); return; }
      const wb = d.getWorkbook();
      const indexes = wb.sheets
        .map((_, i) => i)
        .filter((i) => (scope === 'active' ? i === wb.getActiveSheetIndex() : wb.getSheet(i).visible() !== 0));
      const runs = api.collectPrintPages(wb as never, indexes);
      const pages: PreviewPage[] = [];
      for (const run of runs) {
        const images = await api.loadPrintImages(api.collectPrintImages(run.sheet as never));
        for (const page of run.pages) pages.push({ sheet: run.sheet as never, page, images });
      }
      const fromN = Math.max(1, Number(from) || 1);
      const toN = Math.max(fromN, Number(to) || fromN);
      const sliced = Number(from) ? pages.slice(fromN - 1, toN) : pages;
      if (alive) setState((old) => ({ pages: sliced, index: Math.min(old.index, Math.max(1, sliced.length)) }));
    })().catch(() => { /* preview is best-effort; the pane simply stays empty */ });
    return () => { alive = false; };
  }, [api, d, scope, from, to, tick]);
  const active = state.pages[Math.min(state.index, state.pages.length) - 1];
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !api || !active) return;
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
    if (!ctx) return;
    const area = areaRef.current?.getBoundingClientRect();
    const fit = Math.min(1, 520 / active.page.paperSize.width, Math.max(0.15, ((area?.height ?? 560) - 36) / active.page.paperSize.height));
    canvas.width = Math.round(active.page.paperSize.width * fit);
    canvas.height = Math.round(active.page.paperSize.height * fit);
    ctx.setTransform(fit, 0, 0, fit, 0, 0);
    api.paintPrintPage(ctx as never, active.sheet as never, active.page, active.images, state.pages.length);
  }, [api, active, state.pages.length]);
  const setPage = (index: number): void => setState((old) => ({ ...old, index: Math.min(Math.max(1, index), Math.max(1, old.pages.length)) }));
  return (
    <div className="gc-designer-backstage-preview">
      <div className="gc-designer-backstage-preview-area" ref={areaRef}>
        {active ? <canvas ref={canvasRef} className="gc-designer-backstage-preview-canvas" /> : <div />}
      </div>
      <div className="gc-designer-backstage-preview-pager">
        <button type="button" aria-label="Previous page" className="gc-designer-backstage-pager-button" onClick={() => setPage(state.index - 1)} disabled={state.index <= 1}>‹</button>
        <input type="number" min={1} max={state.pages.length} value={state.pages.length ? state.index : ''} onChange={(event) => setPage(Number(event.target.value) || 1)} />
        <span className="gc-designer-backstage-pager-of">{ofLabel} {state.pages.length}</span>
        <button type="button" aria-label="Next page" className="gc-designer-backstage-pager-button" onClick={() => setPage(state.index + 1)} disabled={state.index >= state.pages.length}>›</button>
      </div>
    </div>
  );
}

/* Info page ----------------------------------------------------------------- */

type DocPropsRecord = Record<string, unknown>;
function docProps(d: ReturnType<typeof useDesigner>): { core: DocPropsRecord; app: DocPropsRecord } {
  const props = d.getWorkbook().docProps as unknown as { coreDocProps: DocPropsRecord; appDocProps: DocPropsRecord };
  return { core: props.coreDocProps ?? {}, app: props.appDocProps ?? {} };
}

function formatDate(value: unknown): string {
  const date = value instanceof Date ? value : typeof value === 'string' || typeof value === 'number' ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : '';
}

/* Backstage root -------------------------------------------------------------- */

export function Backstage(): React.ReactElement {
  const d = useDesigner();
  const [category, setCategory] = useState('New');
  const close = (): void => { d.fileMenuOpen = false; d.invalidate(); };
  // TASK 87: category labels come from the fileMenu resource section (the internal
  // keys stay English because the content switch below compares against them).
  const label = (key: string): string => resolveText(`\${res.fileMenu.${key.toLowerCase()}}`, d.resources) || key;
  /** TASK 87: backstage body texts (`backstage.*` subtree). */
  const bs: Bs = (key, fallback) => resolveText(`\${res.backstage.${key}}`, d.resources) || fallback;
  // TASK 108: the option flags are hoisted to the root so switching pages keeps
  // them (the official backstage keeps a single options object across pages).
  const [openFlags, setOpenFlags] = useState<Record<string, boolean>>({ ...DEFAULT_FLAGS.open });
  const [saveFlags, setSaveFlags] = useState<Record<string, boolean>>({ ...DEFAULT_FLAGS.save });
  const [importKind, setImportKind] = useState('excel');
  const [importFlags, setImportFlags] = useState<Record<string, boolean>>({ ...DEFAULT_FLAGS.importExcel });
  const [importPassword, setImportPassword] = useState('');
  const [exportKind, setExportKind] = useState('excel');
  const [exportFlags, setExportFlags] = useState<Record<string, boolean>>({ ...DEFAULT_FLAGS.exportExcel });
  const [csvIn, setCsvIn] = useState({ rowDelimiter: '\\r\\n', columnDelimiter: ',', fileEncoding: 'UTF8' });
  const firstSheet = d.getWorkbook().getActiveSheet();
  const [csvOut, setCsvOut] = useState<Record<string, string>>({ sheetIndex: String(firstSheet ? d.getWorkbook().getSheetIndex(firstSheet.name()) : 0), row: '0', column: '0', rowCount: String(firstSheet?.getRowCount() ?? 200), columnCount: String(firstSheet?.getColumnCount() ?? 20), rowDelimiter: '', columnDelimiter: ',' });
  const [pdfMeta, setPdfMeta] = useState({ title: '', author: '', application: '', subject: '', keywords: '' });
  const [pdfSheet, setPdfSheet] = useState('all');
  const [fileName, setFileName] = useState('');
  // Print page state (TASK 108): scope, page range, and the sheet print settings.
  const [printScope, setPrintScope] = useState('active');
  const [printFrom, setPrintFrom] = useState('');
  const [printTo, setPrintTo] = useState('');
  const [printTick, setPrintTick] = useState(0);
  // Info page: bump to re-read docProps after edits.
  const [infoTick, setInfoTick] = useState(0);
  const sheet = d.getWorkbook().getActiveSheet();
  const pi = printInfoOf(sheet);
  // GC.Spread.Sheets.Print.PrintPageOrientation: portrait = 1, landscape = 2.
  const PO = d.gc.Spread.Sheets.Print.PrintPageOrientation;
  const orientationLabel = Number(pi.orientation()) === Number(PO.landscape) ? 'landscape' : 'portrait';
  const paperKind = pi.paperSize().kind();
  const scaling = pi.fitPagesWide() > 0 || pi.fitPagesTall() > 0 ? 'fit' : 'none';

  const runPrint = (): void => {
    const wb = d.getWorkbook() as unknown as { print?: (sheetIndex?: number) => void };
    if (typeof wb.print !== 'function') { d.showMessageBox(bs('printUnavailable', 'Printing is not available in this build.'), bs('printTitle', 'Print'), 3); return; }
    wb.print(printScope === 'all' ? undefined : d.getWorkbook().getActiveSheetIndex());
  };

  /** TASK 128 (probes 16/25): like the trial, every File ▸ Export action first opens the
   *  "Save File" dialog (name + file type) and only then downloads. TASK 159: the trial's
   *  PDF button goes through the same dialog (probe `.probe/t159/w1-file.json`). */
  const runExport = async (kind: 'excel' | 'csv' | 'json' | 'javascript' | 'pdf', flags: Record<string, unknown> = {}): Promise<void> => {
    const saved = await d.openSaveFileDialog(kind);
    if (!saved) return;
    await exportWorkbook(d, kind, { ...flags, fileName: saved.fileName, excelFileType: saved.excelFileType });
  };

  const items: { group: string[] }[] = [
    { group: ['New'] },
    { group: ['Open', 'Save'] },
    { group: ['Import', 'Export'] },
    { group: ['Print'] },
    { group: ['Info'] },
  ];
  const backLabel = resolveText('${res.back}', d.resources) || 'Back';
  const formatItems = useMemo(() => ({
    import: [
      { key: 'excel', label: bs('excelFile', 'Excel File') },
      { key: 'csv', label: bs('csvFile', 'CSV File') },
      { key: 'json', label: bs('jsonObsolete', 'SpreadJS JSON (obsolete)') },
    ],
    export: [
      { key: 'excel', label: bs('excelFile', 'Excel File') },
      { key: 'csv', label: bs('csvFile', 'CSV File') },
      { key: 'pdf', label: bs('pdfFile', 'PDF File') },
      { key: 'json', label: bs('jsonObsolete', 'SpreadJS JSON (obsolete)') },
    ],
  }), [bs]);

  return (
    <div className="gc-designer-panel gc-designer-backstage" role="dialog" aria-label={resolveText('${res.ribbon.commands.fileMenuPanel}', d.resources) || 'File'}>
      <div className="gc-designer-backstage-menu">
        <div className="gc-designer-backstage-back" role="button" aria-label={backLabel} onClick={close}>
          <div className="gc-designer-backstage-back-icon"><DesignerIcon className="file-menu-back" size={40} /></div>
        </div>
        {items.map((group, index) => (
          <React.Fragment key={index}>
            <div className="gc-designer-backstage-items">
              {group.group.map((name) => (
                <div
                  key={name}
                  role="menuitemradio"
                  aria-checked={category === name}
                  className={`gc-designer-backstage-item${category === name ? ' selected' : ''}`}
                  onClick={() => setCategory(name)}
                >
                  {label(name)}
                </div>
              ))}
            </div>
            {index < items.length - 1 && <div className="gc-designer-backstage-separator"><fieldset><legend /></fieldset></div>}
          </React.Fragment>
        ))}
      </div>
      <div className="gc-designer-backstage-content">
        <div className="gc-designer-backstage-title">{label(category)}</div>
        {category === 'New' && (
          <div className="gc-designer-backstage-new-list">
            <div className="gc-designer-new-template" role="button" onClick={() => { void confirmNewWorkbook(d); }}>
              <div className="gc-designer-new-thumb">
                <div className="gc-designer-mini-sheet">
                  <div className="gc-designer-mini-corner" />
                  {['A', 'B', 'C'].map((letter) => <div key={letter} className="gc-designer-mini-col">{letter}</div>)}
                  {Array.from({ length: 7 }, (_, row) => (
                    <React.Fragment key={row}>
                      <div className="gc-designer-mini-row">{row + 1}</div>
                      {[0, 1, 2].map((col) => <div key={col} className={`gc-designer-mini-cell${row === 0 && col === 0 ? ' selected' : ''}`} />)}
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <label>{resolveText('${res.blank}', d.resources) || 'Blank'}</label>
            </div>
          </div>
        )}
        {category === 'Open' && (
          <div className="gc-designer-backstage-page">
            <div className="gc-designer-backstage-page-main">
              <div className="gc-designer-backstage-section">{bs('sjsFile', 'SpreadJS File (.sjs)')}</div>
              <Flags items={OPEN_FLAGS} value={openFlags} onChange={setOpenFlags} bs={bs} disabledKeys={['incrementalCalculation', 'calcOnDemand']} />
              <div className="gc-designer-backstage-actions">
                <BigAction icon="file-menu-open" label={bs('openSjsButton', 'Open SJS File')} onClick={() => void openSpreadJsFile(d, openFlags)} />
              </div>
            </div>
          </div>
        )}
        {category === 'Save' && (
          <div className="gc-designer-backstage-page">
            <div className="gc-designer-backstage-page-main">
              <div className="gc-designer-backstage-section">{bs('sjsFile', 'SpreadJS File (.sjs)')}</div>
              <Flags items={SAVE_FLAGS} value={saveFlags} onChange={setSaveFlags} bs={bs} />
              <div className="gc-designer-backstage-actions gc-designer-backstage-actions-row">
                <span className="gc-designer-backstage-filename">
                  {/* TASK 128: the trial's Save panel input carries aria-label="saveFileName"
                   *  (probe `.probe/t128-probe15.json`). */}
                  <input type="text" aria-label="saveFileName" value={fileName} placeholder={bs('fileName', 'File name')} onChange={(event) => setFileName(event.target.value)} />
                  <span>.sjs</span>
                </span>
                <BigAction icon="file-menu-save" label={bs('saveButton', 'Save')} onClick={() => void saveWorkbookFile(d, fileName, saveFlags)} />
              </div>
            </div>
          </div>
        )}
        {category === 'Import' && (
          <div className="gc-designer-backstage-page">
            <FormatList items={formatItems.import} value={importKind} onChange={setImportKind} />
            <div className="gc-designer-backstage-page-main">
              <div className="gc-designer-backstage-section">
                {importKind === 'excel' ? bs('excelFile', 'Excel File') : importKind === 'csv' ? bs('csvFile', 'CSV File') : bs('jsonObsolete', 'SpreadJS JSON (obsolete)')}
              </div>
              {importKind !== 'json' && <div className="gc-designer-backstage-subsection">{bs('openFlags', 'Open Flags')}</div>}
              {importKind === 'excel' && <Flags items={IMPORT_EXCEL_FLAGS} value={importFlags} onChange={setImportFlags} bs={bs} />}
              {importKind === 'csv' && (
                <div className="gc-designer-backstage-fields">
                  {([
                    'rowDelimiter',
                    'columnDelimiter',
                    'fileEncoding',
                  ] as const).map((key) => {
                    const caption = bs(`csv.${key}`, key === 'fileEncoding' ? 'File Encoding' : key === 'rowDelimiter' ? 'Row Delimiter' : 'Column Delimiter');
                    return (
                      <label key={key} className="gc-designer-backstage-field">
                        <span>{caption}</span>
                        {/* TASK 128: the trial exposes each field's caption as its aria-label
                         *  (probes 22/26), so automation reaches them the same way. */}
                        <input type="text" aria-label={caption} value={csvIn[key]} onChange={(event) => setCsvIn({ ...csvIn, [key]: event.target.value })} />
                      </label>
                    );
                  })}
                </div>
              )}
              {importKind === 'excel' && (
                <input className="gc-designer-backstage-password" type="password" placeholder={bs('password', 'Password')} value={importPassword} onChange={(event) => setImportPassword(event.target.value)} />
              )}
              <div className="gc-designer-backstage-actions">
                {importKind === 'excel' && <BigAction icon="file-menu-import" label={bs('importExcelButton', 'Import Excel File')} onClick={() => void importWorkbook(d, 'excel', { ...importFlags, password: importPassword })} />}
                {importKind === 'csv' && <BigAction icon="file-menu-import" label={bs('importCsvButton', 'Import CSV File')} onClick={() => void importWorkbook(d, 'csv', { rowDelimiter: unescapeDelimiters(csvIn.rowDelimiter), columnDelimiter: csvIn.columnDelimiter, encoding: csvIn.fileEncoding })} />}
                {importKind === 'json' && <BigAction icon="file-menu-import" label={bs('importJsonButton', 'Import SSJSON File')} onClick={() => void importWorkbook(d, 'json', {})} />}
              </div>
            </div>
          </div>
        )}
        {category === 'Export' && (
          <div className="gc-designer-backstage-page">
            <FormatList items={formatItems.export} value={exportKind} onChange={setExportKind} />
            <div className="gc-designer-backstage-page-main">
              <div className="gc-designer-backstage-section">
                {exportKind === 'excel' ? bs('excelFile', 'Excel File') : exportKind === 'csv' ? bs('csvFile', 'CSV File') : exportKind === 'pdf' ? bs('pdfFile', 'PDF File') : bs('jsonObsolete', 'SpreadJS JSON (obsolete)')}
              </div>
              {exportKind === 'excel' && <>
                <div className="gc-designer-backstage-subsection">{bs('saveFlags', 'Save Flags')}</div>
                <Flags items={EXPORT_EXCEL_FLAGS} value={exportFlags} onChange={setExportFlags} bs={bs} />
                <div className="gc-designer-backstage-actions">
                  <BigAction icon="file-menu-export" label={bs('exportExcelButton', 'Export Excel File')} onClick={() => void runExport('excel', exportFlags)} />
                </div>
              </>}
              {exportKind === 'csv' && <>
                <div className="gc-designer-backstage-fields">
                  {([
                    ['sheetIndex', 'Sheet Index'],
                    ['row', 'Row Index'],
                    ['column', 'Column Index'],
                    ['rowCount', 'Row Count'],
                    ['columnCount', 'Column Count'],
                    ['rowDelimiter', 'Row Delimiter'],
                    ['columnDelimiter', 'Column Delimiter'],
                  ] as const).map(([key, fallback]) => {
                    const caption = bs(`csv.${key}`, fallback);
                    return (
                      <label key={key} className="gc-designer-backstage-field">
                        <span>{caption}</span>
                        {/* TASK 128: caption doubles as the aria-label, like the trial (probe 24). */}
                        <input type="text" aria-label={caption} value={csvOut[key] ?? ''} onChange={(event) => setCsvOut({ ...csvOut, [key]: event.target.value })} />
                      </label>
                    );
                  })}
                </div>
                <div className="gc-designer-backstage-actions">
                  <BigAction icon="file-menu-export" label={bs('exportCsvButton', 'Export CSV File')} onClick={() => void runExport('csv', { ...csvOut })} />
                </div>
              </>}
              {exportKind === 'pdf' && <>
                <div className="gc-designer-backstage-subsection">{bs('basicSettings', 'Basic Settings')}</div>
                <div className="gc-designer-backstage-fields">
                  {(['title', 'author', 'application', 'subject', 'keywords'] as const).map((key) => (
                    <label key={key} className="gc-designer-backstage-field">
                      <span>{bs(`pdf.${key}`, key === 'keywords' ? 'Key words' : key === 'application' ? 'Application' : key[0].toUpperCase() + key.slice(1))}</span>
                      <input type="text" value={pdfMeta[key]} onChange={(event) => setPdfMeta({ ...pdfMeta, [key]: event.target.value })} />
                    </label>
                  ))}
                </div>
                <div className="gc-designer-backstage-subsection">{bs('exportSettings', 'Export Settings')}</div>
                <label className="gc-designer-backstage-field">
                  <span>{bs('chooseSheet', 'Choose the sheet to export:')}</span>
                  <select value={pdfSheet} onChange={(event) => setPdfSheet(event.target.value)}>
                    <option value="all">{bs('all', 'All')}</option>
                    {d.getWorkbook().sheets.map((entry, index) => <option key={index} value={String(index)}>{entry.name()}</option>)}
                  </select>
                </label>
                <div className="gc-designer-backstage-actions">
                  <BigAction icon="file-menu-export" label={bs('exportPdfButton', 'Export PDF File')} onClick={() => void runExport('pdf', { ...pdfMeta, sheet: pdfSheet })} />
                </div>
              </>}
              {exportKind === 'json' && <>
                <Flags items={[['includePivotCache', 'Save external source pivotCache']]} value={exportFlags} onChange={setExportFlags} bs={bs} />
                <div className="gc-designer-backstage-actions gc-designer-backstage-actions-row">
                  <BigAction icon="file-menu-export" label={bs('exportJsonButton', 'Export SSJSON File')} onClick={() => void runExport('json', { ...exportFlags })} />
                  <BigAction icon="file-menu-export" label={bs('exportJsButton', 'Export Javascript File')} onClick={() => void runExport('javascript', {})} />
                </div>
                <label className="gc-designer-backstage-field gc-designer-backstage-field-inline">
                  <span>{bs('chooseSheet', 'Choose the sheet to export:')}</span>
                  <select value={pdfSheet} onChange={(event) => setPdfSheet(event.target.value)}>
                    <option value="all">{bs('all', 'All')}</option>
                    {d.getWorkbook().sheets.map((entry, index) => <option key={index} value={String(index)}>{entry.name()}</option>)}
                  </select>
                </label>
              </>}
            </div>
          </div>
        )}
        {category === 'Print' && (
          <div className="gc-designer-backstage-page gc-designer-backstage-print-page">
            <div className="gc-designer-backstage-page-main">
              <div className="gc-designer-backstage-actions">
                <BigAction icon="file-menu-print" label={bs('printButton', 'Print')} onClick={runPrint} />
              </div>
              <div className="gc-designer-backstage-section">{bs('settings', 'Settings')}</div>
              <SettingSelect
                icon={<DesignerIcon className="file-menu-print" size={26} />}
                text={printScope === 'all' ? bs('printAllSheets', 'Print All Sheets') : printScope === 'selection' ? bs('printSelection', 'Print Selection') : bs('printActiveSheets', 'Print Active Sheets')}
                sub={bs('printActiveSheetsHint', 'Only print the active sheets')}
                value={printScope}
                onChange={(next) => { setPrintScope(next); setPrintTick((tick) => tick + 1); }}
                items={[
                  { key: 'active', text: bs('printActiveSheets', 'Print Active Sheets'), sub: bs('printActiveSheetsHint', 'Only print the active sheets') },
                  { key: 'all', text: bs('printAllSheets', 'Print All Sheets'), sub: bs('printAllSheetsHint', 'Print all the sheets') },
                  { key: 'selection', text: bs('printSelection', 'Print Selection'), sub: bs('printSelectionHint', 'Print only the selection') },
                ]}
              />
              <span className="gc-designer-backstage-pages">
                <span>{bs('pages', 'Pages:')}</span>
                <NumberSpin value={printFrom} onChange={(next) => { setPrintFrom(next); setPrintTick((tick) => tick + 1); }} />
                <span>{bs('to', 'to')}</span>
                <NumberSpin value={printTo} onChange={(next) => { setPrintTo(next); setPrintTick((tick) => tick + 1); }} />
              </span>
              <SettingSelect
                icon={<span className="gc-designer-backstage-page-icon" />}
                text={orientationLabel === 'landscape' ? bs('landscape', 'Landscape Orientation') : bs('portrait', 'Portrait Orientation')}
                value={orientationLabel}
                onChange={(next) => { pi.orientation(next === 'landscape' ? PO.landscape : PO.portrait); d.invalidate(); }}
                items={[
                  { key: 'portrait', text: bs('portrait', 'Portrait Orientation') },
                  { key: 'landscape', text: bs('landscape', 'Landscape Orientation') },
                ]}
              />
              <SettingSelect
                icon={<span className="gc-designer-backstage-page-icon" />}
                text={(PAPER_ITEMS.find((item) => item.kind === paperKind)?.text ?? 'Letter')}
                sub={PAPER_ITEMS.find((item) => item.kind === paperKind)?.size}
                value={String(paperKind)}
                onChange={(next) => { pi.paperSize().kind(Number(next)); d.invalidate(); }}
                items={PAPER_ITEMS.map((item) => ({ key: String(item.kind), text: item.text, sub: item.size }))}
              />
              <SettingSelect
                icon={<span className="gc-designer-backstage-page-icon gc-designer-backstage-page-icon-narrow" />}
                text={bs('marginsNormal', 'Normal')}
                sub={bs('marginsNormalHint', 'Top:0.75" Bottom:0.75" Left:0.7" ...')}
                value="normal"
                onChange={() => { pi.margin({ top: 75, bottom: 75, left: 70, right: 70, header: 30, footer: 30 }); d.invalidate(); }}
                items={[
                  { key: 'normal', text: bs('marginsNormal', 'Normal'), sub: bs('marginsNormalHint', 'Top:0.75" Bottom:0.75" Left:0.7" ...') },
                  { key: 'wide', text: bs('marginsWide', 'Wide'), sub: bs('marginsWideHint', 'Top:1" Bottom:1" Left:0.7" ...') },
                  { key: 'narrow', text: bs('marginsNarrow', 'Narrow'), sub: bs('marginsNarrowHint', 'Top:0.75" Bottom:0.75" Left:0.25" ...') },
                ]}
              />
              <SettingSelect
                icon={<span className="gc-designer-backstage-page-icon gc-designer-backstage-page-icon-scale" />}
                text={scaling === 'none' ? bs('noScaling', 'No Scaling') : bs('fitToPage', 'Fit to Page')}
                sub={scaling === 'none' ? bs('noScalingHint', 'Print sheets at their actual size') : bs('fitToPageHint', 'Shrink or enlarge to fit on the specified number of pages')}
                value={scaling}
                onChange={(next) => {
                  if (next === 'none') { pi.fitPagesWide(0); pi.fitPagesTall(0); }
                  else { pi.fitPagesWide(1); pi.fitPagesTall(1); }
                  d.invalidate();
                }}
                items={[
                  { key: 'none', text: bs('noScaling', 'No Scaling'), sub: bs('noScalingHint', 'Print sheets at their actual size') },
                  { key: 'fit', text: bs('fitSheetOnePage', 'Fit Sheet on One Page'), sub: bs('fitSheetOnePageHint', 'Fit all content on one page') },
                ]}
              />
              <a className="gc-designer-backstage-link" role="button" onClick={() => showPageSetup(d, 'page')}>{bs('pageSetup', 'Page Setup')}</a>
            </div>
            <PrintPreviewPane d={d} scope={printScope} from={printFrom} to={printTo} tick={printTick + (orientationLabel === 'landscape' ? 2 : 0) + paperKind + (scaling === 'fit' ? 1000 : 0)} ofLabel={bs('of', 'of')} />
          </div>
        )}
        {category === 'Info' && (() => {
          const props = docProps(d);
          const set = (target: DocPropsRecord, key: string, value: string): void => { target[key] = value; setInfoTick((tick) => tick + 1); };
          const field = (textKey: string, textFallback: string, placeholder: string, value: unknown, key: string, target: DocPropsRecord): React.ReactElement => (
            <div key={key} className="gc-designer-backstage-info-row">
              <span className="gc-designer-backstage-info-label">{bs(textKey, textFallback)}</span>
              <input type="text" value={typeof value === 'string' ? value : ''} placeholder={bs(`${key}Placeholder`, placeholder)} onChange={(event) => set(target, key, event.target.value)} />
            </div>
          );
          const readOnly = (textKey: string, textFallback: string, value: string): React.ReactElement => (
            <div key={textKey} className="gc-designer-backstage-info-row">
              <span className="gc-designer-backstage-info-label">{bs(textKey, textFallback)}</span>
              <span className="gc-designer-backstage-info-value">{value}</span>
            </div>
          );
          void infoTick;
          return (
            <div className="gc-designer-backstage-page">
              <div className="gc-designer-backstage-page-main gc-designer-backstage-info">
                <div className="gc-designer-backstage-section">{bs('properties', 'Properties')}</div>
                {field('title', 'Title', 'Add a title', props.core.title, 'title', props.core)}
                {field('tags', 'Tags', 'Add a tag', props.core.keywords, 'keywords', props.core)}
                {field('comments', 'Comments', 'Add comments', props.core.description, 'description', props.core)}
                {readOnly('template', 'Template', String(props.app.template ?? ''))}
                {field('status', 'Status', 'Add text', props.core.contentStatus, 'contentStatus', props.core)}
                {field('categories', 'Categories', 'Add a category', props.core.category, 'category', props.core)}
                {field('subject', 'Subject', 'Specify the subject', props.core.subject, 'subject', props.core)}
                {field('hyperlinkBase', 'Hyperlink Base', 'Add text', props.app.hyperlinkBase, 'hyperlinkBase', props.app)}
                {field('company', 'Company', 'Specify the company', props.app.company, 'company', props.app)}
                <div className="gc-designer-backstage-section">{bs('relatedDates', 'Related Dates')}</div>
                {readOnly('lastModified', 'Last Modified', formatDate(props.core.modified))}
                {readOnly('created', 'Created', formatDate(props.core.created))}
                {readOnly('lastPrinted', 'Last Printed', formatDate(props.core.lastPrinted))}
                <div className="gc-designer-backstage-section">{bs('relatedPeople', 'Related People')}</div>
                {field('manager', 'Manager', 'Specify the manager', props.app.manager, 'manager', props.app)}
                {field('author', 'Author', 'Add an author', props.core.creator, 'creator', props.core)}
                {readOnly('lastModifiedBy', 'Last Modified By', String(props.core.lastModifiedBy ?? ''))}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
