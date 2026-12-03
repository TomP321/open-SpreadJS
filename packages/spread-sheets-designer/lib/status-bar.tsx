import React, { useEffect, useRef, useState } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { resolveText } from './resolve.ts';
import { internals } from './core-internals.ts';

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

/**
 * TASK 147 (official battery, .probe/status-official.json): the status bar items the user
 * toggles from the bar's context menu. Defaults = the trial's checked set: Cell Mode,
 * Progress, Average, Count, Sum, Zoom Slider, Zoom on; Numerical Count, Min, Max off.
 */
export interface StatusBarToggles {
  cellMode: boolean;
  progress: boolean;
  average: boolean;
  count: boolean;
  numericalCount: boolean;
  min: boolean;
  max: boolean;
  sum: boolean;
  zoomSlider: boolean;
  zoom: boolean;
}
const DEFAULT_TOGGLES = (): StatusBarToggles => ({
  cellMode: true, progress: true, average: true, count: true, numericalCount: false, min: false, max: false, sum: true, zoomSlider: true, zoom: true,
});
const toggleState = new WeakMap<object, StatusBarToggles>();

/** TASK 147: the trial zooms by +/- 10% per button click and clamps to 25%..400%
 *  (probe: 30x `+` -> 290% then capped, 40x `-` -> 25%). */
export const ZOOM_STEP = 0.1;
export const ZOOM_MIN = 0.25;
export const ZOOM_MAX = 4;

/** A cell value the trial treats as a calculation error (object wrapper on both engines). */
function isErrorValue(value: unknown): boolean {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as { error?: unknown; _code?: unknown; _error?: unknown };
  if (typeof v.error === 'string' && v.error.startsWith('#')) return true;
  return typeof v._code === 'number' || typeof v._error === 'string';
}

/** Excel serial of a Date (the trial stores dates as serials, so aggregates see numbers). */
function dateSerial(value: Date): number {
  return Math.round((value.getTime() - Date.UTC(1899, 11, 30)) / 86400000);
}

/**
 * TASK 147 (official battery): the bar's aggregates over the selection —
 *  * hidden rows/columns are excluded from EVERY aggregate, Count included;
 *  * Count counts every non-empty visible cell ('', booleans, dates, errors included);
 *  * the numeric aggregates (Average/Sum/Numerical Count/Min/Max) cover values that are
 *    numbers (dates as serials; booleans and text excluded) and disappear as a group as
 *    soon as ANY visible cell of the selection is an error;
 *  * the whole stats group is hidden while fewer than two cells are counted.
 */
export function statusBarAggregates(sheet: {
  getSelections(): { row: number; col: number; rowCount: number; colCount: number }[];
  getValue(row: number, col: number): unknown;
  getRowCount(): number;
  getColumnCount(): number;
  getRowVisible(row: number): boolean;
  getColumnVisible(col: number): boolean;
}): { count: number; numeric: number; sum: number; min: number; max: number; hasError: boolean } {
  let sum = 0, numeric = 0, count = 0, min = Infinity, max = -Infinity;
  let hasError = false;
  let usedRow = -1, usedCol = -1;
  try {
    const used = internals(sheet as never)._usedRange();
    usedRow = used.row; usedCol = used.col;
  } catch { /* no internal view (unit tests) — scan the selection as given */ }
  for (const range of sheet.getSelections()) {
    const R = sheet.getRowCount(), C = sheet.getColumnCount();
    const r0 = Math.max(0, range.row), c0 = Math.max(0, range.col);
    const rc = range.rowCount < 0 ? R : range.rowCount, cc = range.colCount < 0 ? C : range.colCount;
    let r1 = Math.min(r0 + rc - 1, R - 1), c1 = Math.min(c0 + cc - 1, C - 1);
    if (usedRow >= 0) { r1 = Math.min(r1, usedRow); c1 = Math.min(c1, usedCol); }
    for (let row = r0; row <= r1; row++) {
      if (!sheet.getRowVisible(row)) continue;
      for (let col = c0; col <= c1; col++) {
        if (!sheet.getColumnVisible(col)) continue;
        const value = sheet.getValue(row, col);
        if (value == null) continue;
        count++;
        if (isErrorValue(value)) { hasError = true; continue; }
        const num = typeof value === 'number' ? value : value instanceof Date ? dateSerial(value) : undefined;
        if (num !== undefined && Number.isFinite(num)) { numeric++; sum += num; if (num < min) min = num; if (num > max) max = num; }
      }
    }
  }
  return { count, numeric, sum, min: numeric ? min : NaN, max: numeric ? max : NaN, hasError };
}

/** The status-bar context menu (TASK 147): item list with check + live value per row. */
/** TASK 147 (battery status.zoom / status.menu): exported for unit tests. */
export function zoomSliderX(value: number): number {
  // TASK 160 re-probe (`.probe/t160/knob-{official,ours}.json`, 14+23 settled points on the
  // trial): the knob sits at the SUB-PIXEL position of the same `k/248` grid used by the click
  // mapping — `left = (k−65)/3 − 2` below 100 % and `left = (k−248)/12 + 59` above — but the
  // trial quantizes the ZOOM to a 0.01 grid first (0.354839 renders at 0.35's position) and
  // carries two end plateaus: for zoom ≤ 0.27 the knob drops the −2 inset (`(k−65)/3`, so 25 %
  // → −1, 0.26 → −0.172, 0.27 → 0.656) and for zoom ≥ 3.71 a −2 lower intercept
  // (`(k−248)/12 + 57`, so 3.71 → 113.016 … 4 → 119). Measured lag of the trial's own render is
  // ≤ 0.014 px — the old integer rounding was up to 2 px off near the track ends (TASK 158's
  // recorded residual, closed here).
  const q = Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value)) * 100) / 100;
  const k = q * 248;
  let left: number;
  if (q <= 0.27) left = (k - 65) / 3;
  else if (q <= 1) left = (k - 65) / 3 - 2;
  else if (q <= 3.7) left = (k - 248) / 12 + 59;
  else left = (k - 248) / 12 + 57;
  return Math.max(-1, Math.min(119, left));
}

/**
 * TASK 158 (probes `.probe/t158/v15/v16/v17.json`, 49 click + 13 knob measurements on the
 * trial): the status-bar slider maps the pointer to zoom on an exact `k/248` grid after
 * quantizing x to integer pixels of the 125px track. Upper half (≥100%): `g = 248 + 12·(px−63)`
 * — it passes every measured point, the battery's right-end drag included (`px 123` →
 * `968/248` → `3.90322580645`). Lower half: `g = 65 + 3·px` (verified px 5..58) with a 25%
 * plateau below px 5 and a ±2px 100% plateau around px 60..62. The trial stores the value
 * rounded to 12 significant digits (`0.322580645161`, `3.90322580645`), so the result is
 * formatted the same way.
 */
export function zoomSliderValueAt(clientX: number, trackLeft: number, trackWidth: number): number {
  const px = Math.round(((clientX - trackLeft) / trackWidth) * 125);
  let grid: number;
  if (px < 5) grid = 62;
  else if (px <= 58) grid = 65 + 3 * px;
  else if (px <= 62) grid = 248;
  else grid = Math.min(992, 248 + 12 * (px - 63));
  return parseFloat((grid / 248).toPrecision(12));
}

export function menuRows(d: ReturnType<typeof useDesigner>, toggles: StatusBarToggles, agg: ReturnType<typeof statusBarAggregates>): { key: keyof StatusBarToggles; label: string; value: string | null }[] {
  const st = (key: string, en: string): string => resolveText(`\${res.statusBar.${key}}`, d.resources) || en;
  const readyText = st('ready', 'Ready');
  const editing = (() => { try { return !!(d.getWorkbook().getActiveSheet() as { isEditing?(): boolean }).isEditing?.(); } catch { return false; } })();
  const num = (value: number): string => statusNumber(value, cultureDecimalSeparator(d));
  const numbers = !agg.hasError && agg.numeric > 0;
  // TASK 147 (official battery q7): the menu shows the live aggregate ONLY while the bar
  // shows it as well — a single-cell selection leaves the aggregate rows without a value.
  const live = agg.count > 1;
  return [
    { key: 'cellMode', label: st('cellMode', 'Cell Mode'), value: editing ? st('edit', 'Edit') : readyText },
    { key: 'progress', label: st('progress', 'Progress'), value: null },
    { key: 'average', label: st('averageMenu', 'Average'), value: live && numbers ? num(agg.sum / agg.numeric) : null },
    { key: 'count', label: st('countMenu', 'Count'), value: live ? String(agg.count) : null },
    { key: 'numericalCount', label: st('numericalCountMenu', 'Numerical Count'), value: live && !agg.hasError ? String(agg.numeric) : null },
    { key: 'min', label: st('minMenu', 'Min'), value: live && numbers ? num(agg.min) : null },
    { key: 'max', label: st('maxMenu', 'Max'), value: live && numbers ? num(agg.max) : null },
    { key: 'sum', label: st('sumMenu', 'Sum'), value: live && numbers ? num(agg.sum) : null },
    { key: 'zoomSlider', label: st('zoomSlider', 'Zoom Slider'), value: null },
    { key: 'zoom', label: st('zoom', 'Zoom'), value: `${Math.round((d.getWorkbook().getActiveSheet() as { zoom?(): number }).zoom?.() ?? 1) * 100}%` },
  ];
}

export function StatusBar(): React.ReactElement {
  const d = useDesigner();
  useDesignerVersion();
  const sheet = d.getWorkbook().getActiveSheet();
  const barRef = useRef<HTMLDivElement>(null);
  let toggles = toggleState.get(d);
  if (!toggles) { toggles = DEFAULT_TOGGLES(); toggleState.set(d, toggles); }
  const agg = statusBarAggregates(sheet as never);
  const showStats = agg.count > 1; // official hides the stats group unless more than one cell is counted
  const showNumeric = !agg.hasError && agg.numeric > 0;
  const decimalSeparator = cultureDecimalSeparator(d); // TASK 122: the bar follows the active culture
  // TASK 87: the two status texts that exist in the resource tree follow the loaded language package.
  const readyText = resolveText('${res.statusBar.ready}', d.resources) || 'Ready';
  const editText = resolveText('${res.statusBar.edit}', d.resources) || 'Edit';
  const zoomText = resolveText('${res.statusBar.zoom}', d.resources) || 'Zoom';
  const zoom = Math.round((sheet.zoom?.() ?? 1) * 100);
  // TASK 87: stats labels and zoom tooltips follow the loaded language package.
  const st = (key: string, en: string): string => resolveText(`\${res.statusBar.${key}}`, d.resources) || en;
  // TASK 158 (battery `zoom_in_btn`): the trial reports clean values (2 clicks of ▸ from 100%
  // read back `1.2`, not `1.2000000000000002`) — quantize to a 0.1 % grid after every step.
  const setZoom = (value: number): void => { sheet.zoom(Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value)) * 1000) / 1000); d.invalidate(); };
  // TASK 147 (official battery): the edit-mode text — the bar reads "Edit" while the cell
  // editor (or the formula bar) is open.
  const editing = (() => { try { return !!(sheet as { isEditing?(): boolean }).isEditing?.(); } catch { return false; } })();
  // TASK 147: the status-bar context menu — right-click anywhere on the bar.
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const onDown = (event: MouseEvent): void => {
      if (menuRef.current?.contains(event.target as Node)) return;
      setMenu(null);
    };
    const onKey = (event: KeyboardEvent): void => { if (event.key === 'Escape') setMenu(null); };
    document.addEventListener('mousedown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('mousedown', onDown, true); document.removeEventListener('keydown', onKey, true); };
  }, [menu]);
  const rows = menuRows(d, toggles, agg);
  // TASK 147: the trial slider spans 25%..400% on a LOG scale, 100% at the track centre
  // (middle line x=61 of the 125px track, measured on the running trial).
  const sliderX = zoomSliderX(sheet.zoom?.() ?? 1);
  return (
    <div className="gc-designer-panel-container-vertical gc-designer-status-panel">
      <div className="gc-designer-panel">
        <div className="gc-designer-resize-container">
          <div className="gc-designer-statusbar gc-statusBar">
            <div
              className="gc-statusbar"
              ref={barRef}
              onContextMenu={(event) => {
                event.preventDefault();
                setMenu({ x: event.clientX, y: event.clientY });
              }}
            >
              {toggles.cellMode && <div className="gc-statusbar-statusitem-container gc-statusbar-ready" title={st('inMode', 'In {0} mode').replace('{0}', editing ? editText : readyText)}><span>{editing ? editText : readyText}</span></div>}
              {toggles.progress && <div className="gc-statusbar-statusitem-container gc-statusbar-progress" data-visible="false" />}
              {/* TASK 147 (battery status.zoom.controls): the trial keeps the zoom value and the slider
                  mounted at zero size when the status-bar menu switches them off (innerText stays "100%")
                  instead of removing the nodes — so we hide with width:0 overflow:hidden, not unmount. */}
              <div className={`gc-statusbar-statusitem-container gc-statusbar-zoom-value${toggles.zoom ? '' : ' gc-statusbar-off'}`} title={st('zoomLevel', '{0} level').replace('{0}', zoomText)}><span className="gc-statusbar-zoom-panel">{zoom}%</span></div>
              <div className={`gc-statusbar-statusitem-container gc-statusbar-zoom-group${toggles.zoomSlider ? '' : ' gc-statusbar-off'}`}>
                  <div className="gc-statusbar-slider-btn-container" title={st('zoomOut', 'Zoom Out')} onClick={() => setZoom((sheet.zoom?.() ?? 1) - ZOOM_STEP)}>
                    <div className="gc-statusbar-slider-btn gc-statusbar-slider-out" title={st('zoomOut', 'Zoom Out')} />
                  </div>
                  <div className="gc-statusbar-slider-back" title={zoomText} onMouseDown={(event) => {
                    // TASK 158 (probe `.probe/t158/v14.json`, `v15.json`): the trial track is a
                    // plain CLICK target (nothing happens while the button is held, the release
                    // applies the value at the release point); only pressing the KNOB starts a
                    // live drag. Both paths go through the measured grid mapping.
                    const track = event.currentTarget.getBoundingClientRect();
                    const onKnob = (event.target as HTMLElement).classList.contains('gc-statusbar-slider-drag-bar');
                    const apply = (clientX: number): void => {
                      sheet.zoom(zoomSliderValueAt(clientX, track.left, track.width));
                      d.invalidate();
                    };
                    if (!onKnob) {
                      const up = (upEvent: MouseEvent): void => {
                        document.removeEventListener('mouseup', up, true);
                        apply(upEvent.clientX);
                      };
                      document.addEventListener('mouseup', up, true);
                      event.preventDefault();
                      return;
                    }
                    apply(event.clientX);
                    const move = (moveEvent: MouseEvent): void => apply(moveEvent.clientX);
                    const up = (): void => {
                      document.removeEventListener('mousemove', move);
                      document.removeEventListener('mouseup', up);
                    };
                    document.addEventListener('mousemove', move);
                    document.addEventListener('mouseup', up);
                  }}>
                    <div className="gc-statusbar-slider-middle-line" style={{ top: 8, left: 61 }} />
                    <div className="gc-statusbar-slider-progress gc-statusbar-slider-back-progress" />
                    <div className="gc-statusbar-slider-drag-bar" style={{ top: 7, left: sliderX }} />
                  </div>
                  <div className="gc-statusbar-slider-btn-container gc-statusbar-slider-add-btn-container" title={st('zoomIn', 'Zoom In')} onClick={() => setZoom((sheet.zoom?.() ?? 1) + ZOOM_STEP)}>
                    <div className="gc-statusbar-slider-btn gc-statusbar-slider-add-btn gc-statusbar-slider-in" title={st('zoomIn', 'Zoom In')} />
                  </div>
              </div>
              {/* TASK 147 (battery status.texts): the trial lists zoom then the aggregates in the DOM
                  (visual right-alignment stays CSS: stats are absolutely placed left of the slider). */}
              {showStats && (
                <div className="gc-statusbar-stats">
                  {toggles.sum && showNumeric && <div className="gc-statusbar-statusitem-container" title={st('sumTip', 'Sum of selected cells')}><span>{st('sum', 'Sum:')} {statusNumber(agg.sum, decimalSeparator)}</span></div>}
                  {toggles.max && showNumeric && <div className="gc-statusbar-statusitem-container" title={st('maxTip', 'Maximum value in selection')}><span>{st('max', 'Max:')} {statusNumber(agg.max, decimalSeparator)}</span></div>}
                  {toggles.min && showNumeric && <div className="gc-statusbar-statusitem-container" title={st('minTip', 'Minimum value in selection')}><span>{st('min', 'Min:')} {statusNumber(agg.min, decimalSeparator)}</span></div>}
                  {toggles.numericalCount && !agg.hasError && <div className="gc-statusbar-statusitem-container" title={st('numericalCountTip', 'Number of selected cells that contain numerical data')}><span>{st('numericalCount', 'Numerical Count:')} {agg.numeric}</span></div>}
                  {toggles.count && <div className="gc-statusbar-statusitem-container" title={st('countTip', 'Number of selected cells that contain data')}><span>{st('count', 'Count:')} {agg.count}</span></div>}
                  {toggles.average && showNumeric && <div className="gc-statusbar-statusitem-container" title={st('averageTip', 'Average of selected cells')}><span>{st('average', 'Average:')} {statusNumber(agg.sum / agg.numeric, decimalSeparator)}</span></div>}
                </div>
              )}
              <div className="gc-statusbar-menu-host" />
              {menu && (
                <div
                  ref={menuRef}
                  className="gc-ui-contextmenu-container ui-widget gc-statusbar-contextmenu"
                  role="menu"
                  style={{ position: 'fixed', left: Math.max(0, Math.min(menu.x, window.innerWidth - 200)), top: Math.max(0, menu.y - 242) }}
                  data-menu-anchor="statusbar"
                >
                  {rows.map((row) => (
                    <div key={row.key} className="gc-ui-contextmenu-menuitem" role="menuitem" onClick={() => {
                      toggles![row.key] = !toggles![row.key];
                      setMenu(null);
                      d.invalidate();
                    }}>
                      <div className="gc-ui-contextmenu-menuitem-content">
                        <div className="gc-statusbar-contextmenu-check-container" style={{ visibility: toggles![row.key] ? 'visible' : 'hidden' }}>
                          <div className="gc-statusbar-contextmenu-check" />
                        </div>
                        <div className="gc-statusbar-contextmenu-content">{row.label}</div>
                        {row.value != null && <div className="gc-statusbar-contextmenu-status" style={{ display: 'inline-block' }}>{row.value}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
