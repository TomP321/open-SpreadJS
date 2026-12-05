import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { editorCommand } from './command-editor-model.ts';

export const editorOpenCommands: Record<string, SweepCommand> = {
  openCalculator: editorCommand('openCalculator'),
  openColorPicker: editorCommand('openColorPicker'),
  openDateTimePicker: editorCommand('openDateTimePicker'),
  openList: editorCommand('openList'),
  openMonthPicker: editorCommand('openMonthPicker'),
  openMultiColumn: editorCommand('openMultiColumn'),
  openPasteSpecialDialog: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      // The optional interaction hook is a runtime/private renderer capability, not part of the exposed view type.
      const view = sheet?._view() as
        { interaction?: { clipboard?: unknown } } | undefined;
      return view?.interaction?.clipboard !== undefined; // trial: false with an empty clipboard
    },
  },
  openSlider: editorCommand('openSlider'),
  openTimePicker: editorCommand('openTimePicker'),
  openUrl: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      const row = num(options.row) ?? sheet.getActiveRowIndex();
      const col = num(options.col) ?? sheet.getActiveColumnIndex();
      // The cell hyperlink getter exposes an unknown payload; the command probes the optional URL.
      const link = sheet.getHyperlink(row, col) as
        { url?: string } | null | undefined;
      if (!link?.url) return false; // trial: false when the active cell has no hyperlink
      if (typeof window !== 'undefined') window.open(link.url, '_blank');
      return true;
    },
  },
  openWorkflowList: editorCommand('openWorkflowList'),
};
