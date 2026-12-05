import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import { invalidateChartLauncherState, toA1 } from '../commands/insert.ts';
import { activeSheet } from '../commands/base.ts';
import { chartsOf } from '../core-internals.ts';
import { consumeFormatPainter } from '../commands/format-painter.ts';
import type { WorkbookEvents } from './event-types.ts';

const insertColumnName = (index: number): string =>
  toA1({ row: 0, col: index, rowCount: 1, colCount: 1 }).replace(/\d+$/, '');

/** `SelectionChanged` event args (the designer binds a second, args-only handler). */
type SelectionChangedArgs = GC.Spread.Sheets.ISelectionChangedEventArgs & {
  /** TASK 70: our core marks interaction-driven selections (grid/keyboard/name box) `true`;
   * programmatic `setSelection`/`setActiveCell` calls come through `false`. */
  byUser?: boolean;
};

export function bindSelectionEvents(d: Designer, events: WorkbookEvents): void {
  // TASK 70: dedicated cache listener (the painter/pick handler below keeps its historical
  // single-parameter signature untouched). `info` is the SECOND handler parameter (core
  // `events.ts` emits `(eventObject, info)`).
  const chartLauncherEvents = (
    event: unknown,
    args?: SelectionChangedArgs,
  ): void => {
    // Trial parity: the eight chart launchers keep their creation-time state until a USER
    // selection change arrives (the trial ignores API selections and data writes here).
    if (args?.byUser === true) invalidateChartLauncherState(d);
    void event;
  };
  try {
    d.getWorkbook().bind(events.SelectionChanged, chartLauncherEvents);
  } catch {
    /* ignore */
  }
  // TASK 74 (measured on the trial, `.probe/t74/measure9-official.json`): making a cell
  // selection drops the selected floating objects — after a cell click the chart is no
  // longer selected and its Chart Design tab closes. Our core already clears the
  // shape/picture selection on a grid click (`interaction.ts`), but a chart keeps its
  // selection flag because its hit-testing lives on the chart's own host element, so the
  // designer closes it here.
  const closeObjectSelection = (
    event: unknown,
    args?: SelectionChangedArgs,
  ): void => {
    // Legacy args-only event dispatch puts the selection payload in the first parameter.
    const info =
      args?.byUser !== undefined ? args : (event as SelectionChangedArgs);
    if (info?.byUser !== true) return;
    for (const chart of chartsOf(info.sheet ?? activeSheet(d)).all())
      if (chart.isSelected?.()) chart.isSelected(false);
  };
  try {
    d.getWorkbook().bind(events.SelectionChanged, closeObjectSelection);
    d._workbookHandlers.push([events.SelectionChanged, closeObjectSelection]);
  } catch {
    /* ignore */
  }
  /* TASK 107: the core emits workbook events as `(eventObject, info)`, so this handler must read
   * the args from the SECOND parameter (the neighbouring handlers do; this one kept the historical
   * single-parameter signature). With `args` holding the event object, `args.byUser`/`args.sheet`
   * were always undefined: the format painter never painted on a user click, and the "select a
   * range on the sheet" flow (chart/conditional-formatting picking) never completed. */
  d.getWorkbook().bind(
    events.SelectionChanged,
    (event: unknown, args?: SelectionChangedArgs) => {
      // Legacy args-only event dispatch puts the selection payload in the first parameter.
      const info =
        args?.byUser !== undefined || args?.sheet !== undefined
          ? args
          : (event as SelectionChangedArgs);
      const painter = d._formatPainterStyle;
      // Trial (TASK 75 r3 probe): an API-driven selection change does NOT consume the
      // armed format painter — only a user interaction paints.
      if (painter && info?.byUser === true && !d._applyingPainter) {
        d._applyingPainter = true;
        try {
          d.runUndoable('applyFormatPainter', {});
        } finally {
          // TASK 107: only the unlocked (single-click) painter consumes itself; the trial's
          // double-click lock keeps painting the following targets.
          consumeFormatPainter(d);
          d._applyingPainter = false;
        }
      }
      const pick = d._rangePick;
      if (pick && info?.sheet) {
        const ranges = info.sheet.getSelections?.() ?? [];
        const range = ranges[0];
        if (range && range.rowCount > 0 && range.colCount > 0) {
          const endRow = range.row + range.rowCount - 1,
            endCol = range.col + range.colCount - 1;
          const same = range.row === endRow && range.col === endCol;
          const address = `${insertColumnName(range.col)}${range.row + 1}${same ? '' : `:${insertColumnName(endCol)}${endRow + 1}`}`;
          d._rangePick = null;
          pick.done(address);
          d.invalidate();
        }
      }
      void args;
    },
  );
}
