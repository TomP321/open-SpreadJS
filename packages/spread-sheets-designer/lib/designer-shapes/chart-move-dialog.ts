import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import { messageText } from '../resolve.ts';
import { chartSheetOf, moveChartToSheet } from './chart-move.ts';

/**
 * Move Chart dialog (TASK 68), matching the trial: "New sheet:" with a name
 * editor, "Object in:" with the sheet dropdown; OK re-creates the chart on the
 * target sheet (`charts.add` + the series plans) and carries its chartSpace
 * payload over so styles survive. Like the trial the dialog also opens without
 * a selected chart (OK then just closes).
 */
export function showMoveChartDialog(
  d: Designer,
  chart: GC.Spread.Sheets.Charts.Chart | null,
): void {
  const workbook = d.getWorkbook();
  const names: string[] = [];
  for (let index = 0; index < workbook.getSheetCount(); index++)
    names.push(workbook.getSheet(index).name());
  const currentName = chart ? sheetNameOfChart(d, chart) : '';
  d.showDialog(
    'moveChartDialogTemplate',
    {
      mode: 'object',
      newSheetName: '',
      sheetName: currentName || (names[0] ?? ''),
      sheets: names,
    },
    (data) => {
      if (!chart) return;
      const mode = String(data.mode ?? 'object');
      let target: GC.Spread.Sheets.Worksheet | null = null;
      if (mode === 'new') {
        const name = String(data.newSheetName ?? '').trim();
        if (!name || names.includes(name)) {
          d.showMessageBox(
            messageText(
              d,
              'sheetNameExists',
              'A sheet with that name already exists.',
            ),
            messageText(d, 'moveChart', 'Move Chart'),
            3,
          );
          return;
        }
        target = addNamedSheet(workbook, name);
      } else {
        target =
          workbook.getSheetFromName(String(data.sheetName ?? '')) ?? null;
      }
      if (!target || target === chartSheetOf(chart)) return;
      moveChartToSheet(d, chart, target);
      d.invalidate();
    },
    () => undefined,
  );
}
function sheetNameOfChart(
  d: Designer,
  chart: GC.Spread.Sheets.Charts.Chart,
): string {
  return (
    chartSheetOf(chart)?.name() ??
    d.getWorkbook().getActiveSheet()?.name() ??
    ''
  );
}
/** Appends a regular worksheet with the given name (the trial's Move Chart ▸ New sheet). */
function addNamedSheet(
  workbook: GC.Spread.Sheets.Workbook,
  name: string,
): GC.Spread.Sheets.Worksheet {
  const at = workbook.getSheetCount();
  workbook.addSheet(at);
  const created = workbook.getSheet(at);
  created.name(name);
  return created;
}
