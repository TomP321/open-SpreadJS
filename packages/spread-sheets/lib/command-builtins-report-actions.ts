import type { SweepCommand } from './command-sweep-type.ts';
import { reportAt, reportSetCollapseAll } from './command-report-model.ts';

export const reportActionsCommands: Record<string, SweepCommand> = {
  reportSheetSubmit: {
    canUndo: false,
    execute(context, options) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      sheet.submit();
      return true;
    },
  },
  reportSheetRegenerateReport: {
    canUndo: false,
    execute(context, options) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      sheet.regenerateReport();
      return true;
    },
  },
  reportSheetCollapseAll: {
    canUndo: true,
    execute(context, options, isUndo) {
      return reportSetCollapseAll(context, options, isUndo, true);
    },
  },
  reportSheetExpandAll: {
    canUndo: true,
    execute(context, options, isUndo) {
      return reportSetCollapseAll(context, options, isUndo, false);
    },
  },
};
