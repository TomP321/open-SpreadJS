import React from 'react';
import { useDesigner, useDesignerVersion } from './store.js';
import { resolveText } from './resolve.js';

/**
 * Status-bar number format, measured black-box against the official bar (TASK 103):
 * 10 significant digits, then plain number text (`153.33333333333334` -> `153.3333333`,
 * float noise cleaned, `3e+21` exponential at >=1e21), thousands-agnostic.
 * TASK 122: the official bar writes the DECIMAL separator of the active culture
 * (`1236568,391` with it-IT), so the plain text re-points that one character.
 */
export function statusNumber(value: number, decimalSeparator?: string): string {
  if (!Number.isFinite(value)) return String(value);
  const text = String(Number(value.toPrecision(10)));
  return decimalSeparator && decimalSeparator !== '.' ? text.split('.').join(decimalSeparator) : text;
}

/** Decimal separator of the workbook's active culture (CultureManager), undefined when unknown. */
export function cultureDecimalSeparator(d: { gc?: unknown }): string | undefined {
  try {
    const common = (d.gc as { Spread?: { Common?: { CultureManager?: { culture(): string; getCultureInfo(name: string): { NumberFormat?: { numberDecimalSeparator?: string } } } } } } | undefined)?.Spread?.Common;
    const manager = common?.CultureManager;
    if (!manager) return undefined;
    return manager.getCultureInfo(manager.culture())?.NumberFormat?.numberDecimalSeparator;
  } catch {
    return undefined;
  }
}

export function StatusBar(): React.ReactElement {
  const d = useDesigner();
  useDesignerVersion();
  const sheet = d.getWorkbook().getActiveSheet();
  const ranges = sheet.getSelections();
  let sum = 0, count = 0, numeric = 0;
  for (const range of ranges) {
    const r = Math.max(0, range.row), c = Math.max(0, range.col);
    const rc = range.rowCount < 0 ? sheet.getRowCount() : range.rowCount;
    const cc = range.colCount < 0 ? sheet.getColumnCount() : range.colCount;
    for (let row = r; row < r + rc; row++) for (let col = c; col < c + cc; col++) {
      const value = sheet.getValue(row, col);
      // TASK 103 (official battery): Count counts every cell that holds a value (empty strings
      // and booleans included); only finite numbers feed Sum/Average.
      if (value != null) count++;
      if (typeof value === 'number' && Number.isFinite(value)) { numeric++; sum += value; }
    }
  }
  const showStats = count > 1; // official hides the stats group unless more than one cell is counted
  const decimalSeparator = cultureDecimalSeparator(d); // TASK 122: the bar follows the active culture
  // TASK 87: the two status texts that exist in the resource tree follow the loaded language package.
  const readyText = resolveText('${res.statusBar.ready}', d.resources) || 'Ready';
  const zoomText = resolveText('${res.statusBar.zoom}', d.resources) || 'Zoom';
  const zoom = Math.round((sheet.zoom?.() ?? 1) * 100);
  // TASK 87: stats labels and zoom tooltips follow the loaded language package.
  const st = (key: string, en: string): string => resolveText(`\${res.statusBar.${key}}`, d.resources) || en;
  const setZoom = (value: number): void => { sheet.zoom(Math.min(4, Math.max(0.1, value))); d.invalidate(); };
  const sliderX = 62;
  return (
    <div className="gc-designer-panel-container-vertical gc-designer-status-panel">
      <div className="gc-designer-panel">
        <div className="gc-designer-resize-container">
          <div className="gc-designer-statusbar gc-statusBar">
            <div className="gc-statusbar">
              <div className="gc-statusbar-statusitem-container gc-statusbar-ready" title={st('inMode', 'In {0} mode').replace('{0}', readyText)}><span>{readyText}</span></div>
              {showStats && (
                <div className="gc-statusbar-stats">
                  {numeric > 0 && <span>{st('sum', 'Sum:')} {statusNumber(sum, decimalSeparator)}</span>}
                  <span>{st('count', 'Count:')} {count}</span>
                  {numeric > 0 && <span>{st('average', 'Average:')} {statusNumber(sum / numeric, decimalSeparator)}</span>}
                </div>
              )}
              <div className="gc-statusbar-statusitem-container gc-statusbar-zoom-value" title={st('zoomLevel', '{0} level').replace('{0}', zoomText)}><span className="gc-statusbar-zoom-panel">{zoom}%</span></div>
              <div className="gc-statusbar-zoom-group">
                <div className="gc-statusbar-slider-btn-container" title={st('zoomOut', 'Zoom Out')} onClick={() => setZoom((sheet.zoom?.() ?? 1) - 0.1)}>
                  <div className="gc-statusbar-slider-btn gc-statusbar-slider-out" title={st('zoomOut', 'Zoom Out')} />
                </div>
                <div className="gc-statusbar-slider-back" title={zoomText} onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
                  setZoom(0.1 + ratio * 0.9);
                }}>
                  <div className="gc-statusbar-slider-middle-line" style={{ top: 8, left: 61 }} />
                  <div className="gc-statusbar-slider-progress" />
                  <div className="gc-statusbar-slider-drag-bar" style={{ top: 7, left: sliderX }} />
                </div>
                <div className="gc-statusbar-slider-btn-container" title={st('zoomIn', 'Zoom In')} onClick={() => setZoom((sheet.zoom?.() ?? 1) + 0.1)}>
                  <div className="gc-statusbar-slider-btn gc-statusbar-slider-in" title={st('zoomIn', 'Zoom In')} />
                </div>
              </div>
              <div className="gc-statusbar-menu-host" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
