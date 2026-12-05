import type { DesignerApi as Designer } from '../designer-api.ts';
import { applyBuiltin } from '../commands/actions.ts';

/** Payload of the '__designerUndoable' command the undo bridge registers on the workbook command manager. */
interface UndoBridgeCommand {
  cmd: string;
  actionName: string;
  args?: Record<string, unknown>;
  before?: string;
  after?: string;
  sheetKey: number;
}

export function installUndoBridge(d: Designer): void {
  d._undoTarget = '__designerUndoable';
  d.getWorkbook()
    .commandManager()
    .register('__designerUndoable', {
      canUndo: true,
      execute: (_ctx: unknown, options: UndoBridgeCommand, isUndo: boolean) => {
        const sheet = d._undoSheets.get(options.sheetKey);
        if (!sheet) return false;
        // TASK 157 item 5: the bridge's own writes must not be re-recorded by the comment recorder.
        d._undoBridgeBusy = true;
        try {
          if (isUndo) {
            if (options.before) sheet.fromJSON(JSON.parse(options.before));
            d.invalidate();
            // TASK 139 (battery `dsn.*` official stepRets): the trial's Designer commands report
            // `undefined` from their undo replay — `Designer.hideRows` is the measured exception
            // (undo=true, redo=undefined).
            return options.actionName === 'hideRows' ? true : undefined;
          }
          if (options.after) {
            sheet.fromJSON(JSON.parse(options.after));
            d.invalidate();
            return undefined; // redo replay: the trial's Designer commands report nothing (dsn stepRets)
          }
          const result = applyBuiltin(
            d,
            options.actionName,
            options.args ?? {},
          );
          options.after = JSON.stringify(sheet.toJSON());
          d.invalidate();
          return result === false ? false : undefined;
        } finally {
          d._undoBridgeBusy = false;
        }
      },
    });
  // TASK 139 (battery `ui.type_enter` official `after.um.cmds=['editCell']`, fresh-page probe
  // 2026-11-29 — round 1's 'Designer.deleteLeftCells' label came from a cross-case-contaminated
  // page where the official keyboard input no-oped): the trial hosts the cell-edit commit under
  // the CORE `editCell` command; the Designer installs no override.
}
