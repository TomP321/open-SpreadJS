import type { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';
import {
  cultureDecimalSeparator,
  statusNumber,
  type statusBarAggregates,
} from './status-bar-aggregates.ts';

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
  cellMode: true,
  progress: true,
  average: true,
  count: true,
  numericalCount: false,
  min: false,
  max: false,
  sum: true,
  zoomSlider: true,
  zoom: true,
});
export const toggleState = new WeakMap<object, StatusBarToggles>();

export function menuRows(
  designer: ReturnType<typeof useDesigner>,
  toggles: StatusBarToggles,
  aggregates: ReturnType<typeof statusBarAggregates>,
): { key: keyof StatusBarToggles; label: string; value: string | null }[] {
  const label = (key: string, en: string): string =>
    resolveText(`\${res.statusBar.${key}}`, designer.resources) || en;
  const readyText = label('ready', 'Ready');
  const editing = (() => {
    try {
      return !!designer.getWorkbook().getActiveSheet().isEditing?.();
    } catch {
      return false;
    }
  })();
  const formatNumber = (value: number): string =>
    statusNumber(value, cultureDecimalSeparator(designer));
  const numbers = !aggregates.hasError && aggregates.numeric > 0;
  // TASK 147 (official battery q7): the menu shows the live aggregate ONLY while the bar
  // shows it as well — a single-cell selection leaves the aggregate rows without a value.
  const live = aggregates.count > 1;
  return [
    {
      key: 'cellMode',
      label: label('cellMode', 'Cell Mode'),
      value: editing ? label('edit', 'Edit') : readyText,
    },
    { key: 'progress', label: label('progress', 'Progress'), value: null },
    {
      key: 'average',
      label: label('averageMenu', 'Average'),
      value:
        live && numbers
          ? formatNumber(aggregates.sum / aggregates.numeric)
          : null,
    },
    {
      key: 'count',
      label: label('countMenu', 'Count'),
      value: live ? String(aggregates.count) : null,
    },
    {
      key: 'numericalCount',
      label: label('numericalCountMenu', 'Numerical Count'),
      value: live && !aggregates.hasError ? String(aggregates.numeric) : null,
    },
    {
      key: 'min',
      label: label('minMenu', 'Min'),
      value: live && numbers ? formatNumber(aggregates.min) : null,
    },
    {
      key: 'max',
      label: label('maxMenu', 'Max'),
      value: live && numbers ? formatNumber(aggregates.max) : null,
    },
    {
      key: 'sum',
      label: label('sumMenu', 'Sum'),
      value: live && numbers ? formatNumber(aggregates.sum) : null,
    },
    {
      key: 'zoomSlider',
      label: label('zoomSlider', 'Zoom Slider'),
      value: null,
    },
    {
      key: 'zoom',
      label: label('zoom', 'Zoom'),
      value: `${Math.round(designer.getWorkbook().getActiveSheet().zoom?.() ?? 1) * 100}%`,
    },
  ];
}
