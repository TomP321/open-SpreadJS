import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeRanges, activeSheet } from '../commands/actions.ts';
import { type Bounds } from '../data-engine.ts';
import { applySeriesFill } from '../dialogs/GoToDialogs.tsx';

/** Series (Home > Fill): fills the selection through the core's `fillAuto`. */
export function showSeries(d: Designer): void {
  const sheet = activeSheet(d);
  const selection = activeRanges(sheet)[0] ?? {
    row: sheet.getActiveRowIndex(),
    col: sheet.getActiveColumnIndex(),
    rowCount: 1,
    colCount: 1,
  };
  const scope: Bounds = {
    row: Math.max(0, selection.row),
    col: Math.max(0, selection.col),
    rowCount:
      selection.rowCount < 0
        ? sheet.getRowCount() - selection.row
        : Math.max(1, selection.rowCount),
    colCount:
      selection.colCount < 0
        ? sheet.getColumnCount() - selection.col
        : Math.max(1, selection.colCount),
  };
  // The trial remembers the last dialog options instead of re-deriving them from the new selection.
  const previous = d._seriesSettings;
  d.showDialog(
    TemplateNames.FillSeriesDialogTemplate ?? 'fillSeriesDialogTemplate',
    {
      seriesIn:
        previous?.seriesIn ??
        (scope.rowCount >= scope.colCount ? 'columns' : 'rows'),
      type: previous?.type ?? 'linear',
      unit: previous?.unit ?? 'day',
      trend: previous?.trend ?? false,
      step: previous?.step ?? '1',
      stop: previous?.stop ?? '',
    },
    (data) => {
      const options = {
        seriesIn: String(data.seriesIn ?? 'columns'),
        type: String(data.type ?? 'linear'),
        unit: String(data.unit ?? 'day'),
        trend: data.trend === true,
        step: String(data.step ?? '1'),
        stop: String(data.stop ?? ''),
      };
      d._seriesSettings = options;
      applySeriesFill(d.gc, sheet, scope, options);
      d.invalidate();
    },
  );
}
