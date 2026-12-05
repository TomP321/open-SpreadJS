import { num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { reportAt } from './command-report-model.ts';

export const reportDisplayCommands: Record<string, SweepCommand> = {
  // --- ReportSheet (Spread Reports) commands ---------------------------------
  // The trial registers these for the report add-on; our core bundles ReportSheet,
  // so they run against report sheets (like `DefineColumn` does for TableSheet)
  // and report `false` for everything else (d.ts: execute(context, options, isUndo)).
  ReportChartPreviewVisible: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      const row = num(options.row) ?? sheet.getActiveRowIndex();
      const col = num(options.col) ?? sheet.getActiveColumnIndex();
      if (isUndo) {
        if (typeof options._previousVisible !== 'boolean') return false;
        sheet._chartPreviewVisible(row, col, options._previousVisible);
        return true;
      }
      options._previousVisible = sheet._chartPreviewVisible(row, col);
      const visible =
        typeof options.visible === 'boolean'
          ? options.visible
          : !options._previousVisible;
      sheet._chartPreviewVisible(row, col, visible);
      return true;
    },
  },
  ReportCollapseButtonToggle: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      const row = num(options.row) ?? sheet.getActiveRowIndex();
      const col = num(options.col) ?? sheet.getActiveColumnIndex();
      if (isUndo) {
        if (typeof options._previousVisible !== 'boolean') return false;
        sheet._collapseButtonVisible(row, col, options._previousVisible);
        return true;
      }
      options._previousVisible = sheet._collapseButtonVisible(row, col);
      sheet._collapseButtonVisible(row, col, !options._previousVisible);
      return true;
    },
  },
};
