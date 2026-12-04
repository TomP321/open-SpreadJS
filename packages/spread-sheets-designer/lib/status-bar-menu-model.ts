import type { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';
import { cultureDecimalSeparator, statusNumber, type statusBarAggregates } from './status-bar-aggregates.ts';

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
export const DEFAULT_TOGGLES = (): StatusBarToggles => ({
  cellMode: true, progress: true, average: true, count: true, numericalCount: false, min: false, max: false, sum: true, zoomSlider: true, zoom: true,
});
export const toggleState = new WeakMap<object, StatusBarToggles>();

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
