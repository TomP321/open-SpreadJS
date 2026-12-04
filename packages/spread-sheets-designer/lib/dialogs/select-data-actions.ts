import type { SelectDataBodyProps } from './select-data-types.ts';
import { readRangeTexts, A1 } from './select-data-references.ts';
import { chartsOf } from '../core-internals.ts';
import { flippedSeries, flippedCategories } from './select-data-orientation.ts';

export function selectDataActions({ designer, data, update }: SelectDataBodyProps) {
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
  return { series, select, move, editSeries, editCategories, hiddenAndEmpty, switchOrientation, pickRange };
}
