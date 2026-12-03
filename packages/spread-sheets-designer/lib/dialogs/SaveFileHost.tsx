/* TASK 128 (trial probes `.probe/t128-probe16.json`, `.probe/t128-probe25-official.json`):
 * every File ▸ Export action first opens a "Save File" dialog — a File Name input with the
 * fixed extension suffix, a File Type combo (Excel offers Workbook (*.xlsx) / Workbook
 * Template (*.xltx) / Macro-Enabled Workbook (*.xlsm) / Macro-Enabled Template (*.xltm);
 * CSV, SSJSON and JS show their single type) and OK/Cancel. OK downloads
 * `<typed name or "export">.<chosen extension>`; Cancel aborts the export. */
import React, { useEffect, useRef, useState } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';

type Kind = 'excel' | 'csv' | 'json' | 'javascript' | 'pdf';

interface FileTypeOption {
  ext: string;
  /** Resource key; the label falls back to the trial's English text. */
  key: string;
  fallback: string;
}

const TYPES: Record<Kind, FileTypeOption[]> = {
  excel: [
    { ext: 'xlsx', key: 'saveTypeWorkbook', fallback: 'Workbook (*.xlsx)' },
    { ext: 'xltx', key: 'saveTypeWorkbookTemplate', fallback: 'Workbook Template (*.xltx)' },
    { ext: 'xlsm', key: 'saveTypeMacroWorkbook', fallback: 'Macro-Enabled Workbook (*.xlsm)' },
    { ext: 'xltm', key: 'saveTypeMacroTemplate', fallback: 'Macro-Enabled Template (*.xltm)' },
  ],
  csv: [{ ext: 'csv', key: 'saveTypeCsv', fallback: '.csv' }],
  json: [{ ext: 'ssjson', key: 'saveTypeSsjson', fallback: '.ssjson' }],
  javascript: [{ ext: 'js', key: 'saveTypeJs', fallback: '.js' }],
  pdf: [{ ext: 'pdf', key: 'saveTypePdf', fallback: 'PDF File (*.pdf)' }],
};

export function SaveFileHost({ designer }: { designer: Designer }): React.ReactElement {
  const state = designer.saveFileDialog!;
  const options = TYPES[state.kind];
  const [ext, setExt] = useState(options[0].ext);
  const [name, setName] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  // Keyboard behaviour like the other designer dialogs (TASK 121 pattern): the primary
  // button takes focus on open, Enter confirms, Escape cancels and focus returns.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    rootRef.current?.querySelector<HTMLElement>('.gc-dialog-button-primary')?.focus();
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        designer.closeSaveFileDialog(null);
      } else if (event.key === 'Enter' && (event.target as HTMLElement)?.tagName !== 'SELECT') {
        event.preventDefault();
        designer.closeSaveFileDialog({ fileName: name.trim(), excelFileType: ext });
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (previous && previous.isConnected && document.contains(previous)) previous.focus();
    };
  }, [designer, name, ext]);
  const label = (entry: FileTypeOption): string => resolveText(`\${res.${entry.key}}`, designer.resources) || entry.fallback;
  // TASK 159 (live probe on the trial, `.probe/t159/w1-file.json` `_savedlg_csv`/`_savedlg_pdf`):
  // with a single file type the trial's dialog shows only the File Name row — no File Type combo.
  const showType = options.length > 1;
  return (
    <div
      className="gc-designer-messagebox-overlay"
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) designer.closeSaveFileDialog(null); }}
    >
      {/* TASK 135: same message-box shell as MessageBoxHost — carry `.gc-designer-message-box`
       * and a `.gc-dialog-title` so the dialog reads identically through the public DOM. */}
      <div ref={rootRef} className="gc-designer-messagebox gc-designer-message-box gc-dialog gc-designer-savefile" role="dialog" aria-modal="true" aria-label={resolveText('${res.saveFileTitle}', designer.resources) || 'Save File'}>
        <div className="gc-messagebox-header">
          <div className="gc-messagebox-title gc-dialog-title">{resolveText('${res.saveFileTitle}', designer.resources) || 'Save File'}</div>
          <button className="gc-dialog-close" aria-label={resolveText('${res.close}', designer.resources) || 'Close'} onClick={() => designer.closeSaveFileDialog(null)}>×</button>
        </div>
        <div className="gc-designer-savefile-body">
          <label className="gc-designer-backstage-field">
            <span>{resolveText('${res.fileNameColon}', designer.resources) || 'File Name:'}</span>
            <span className="gc-designer-backstage-filename">
              <input type="text" aria-label="File Name:" value={name} onChange={(event) => setName(event.target.value)} />
              <span>.{ext}</span>
            </span>
          </label>
          {showType && <label className="gc-designer-backstage-field">
            <span>{resolveText('${res.fileTypeColon}', designer.resources) || 'File Type:'}</span>
            <select aria-label="File Type:" value={ext} onChange={(event) => setExt(event.target.value)}>
              {options.map((entry) => <option key={entry.ext} value={entry.ext}>{label(entry)}</option>)}
            </select>
          </label>}
        </div>
        <div className="gc-dialog-footer">
          <button
            aria-label={resolveText('${res.ok}', designer.resources)}
            className="gc-dialog-button gc-dialog-button-primary"
            onClick={() => designer.closeSaveFileDialog({ fileName: name.trim(), excelFileType: ext })}
          >{resolveText('${res.ok}', designer.resources) || 'OK'}</button>
          <button aria-label={resolveText('${res.cancel}', designer.resources)} className="gc-dialog-button" onClick={() => designer.closeSaveFileDialog(null)}>
            {resolveText('${res.cancel}', designer.resources) || 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}
