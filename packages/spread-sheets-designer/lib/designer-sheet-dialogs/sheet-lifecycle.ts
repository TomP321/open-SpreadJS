import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { type Worksheet } from '../core-internals.ts';

export function showMoveOrCopySheet(d: Designer, sheetArg?: Worksheet): void {
  if (!d.ensureStructureEditable()) return;
  const workbook = d.getWorkbook();
  /* TASK 157 item 2 (`.probe/t157/k69-tabs-full.mjs`, 19.2.5 trial): a Move-or-Copy (move as well
   * as copy) wipes the workbook undo stack — a `renameSheet` recorded before it is gone. */
  const commit = (): void => {
    workbook.undoManager().clear();
    d.invalidate();
  };
  // TASK 110: the dialog moves/copies the sheet whose TAB opened the menu (the trial targets the
  // clicked tab, not the active sheet), and its "Before sheet" combo pre-selects the FIRST option
  // of the list (measured: moving a middle tab with the untouched combo lands before sheet 0).
  const sheet = sheetArg ?? workbook.getActiveSheet();
  // TASK 157 (`.probe/t157/k3a-tabs2.json`, Move or Copy over Base/Calc/Tail with Tail hidden):
  // the trial's "Before sheet" list offers the VISIBLE sheets only — a hidden sheet is not a drop
  // target — followed by "(move to end)".
  const names = workbook.sheets
    .filter((candidate) => candidate.visible())
    .map((candidate) => candidate.name());
  d.showDialog(
    'moveOrCopySheetDialog',
    { names, before: names[0], copy: false },
    (data) => {
      const source = workbook.getSheetIndex(sheet.name());
      let target =
        data.before === '(move to end)'
          ? workbook.getSheetCount()
          : workbook.getSheetIndex(String(data.before));
      if (target < 0 || source < 0) return;
      if (data.copy) {
        let suffix = 2;
        while (workbook.getSheetFromName(`${sheet.name()} (${suffix})`))
          suffix++;
        const name = `${sheet.name()} (${suffix})`;
        const copy = new d.gc.Spread.Sheets.Worksheet(name);
        copy.fromJSON(sheet.toJSON());
        copy.name(name);
        workbook.addSheet(target, copy);
        workbook.setActiveSheetIndex(target);
      } else if (target !== source && target !== source + 1) {
        workbook.removeSheet(source);
        if (target > source) target--;
        workbook.addSheet(target, sheet);
        workbook.setActiveSheetIndex(target);
      }
      commit();
    },
  );
}
export function showUnhideSheet(d: Designer): void {
  if (!d.ensureStructureEditable()) return;
  const workbook = d.getWorkbook();
  const names = workbook.sheets
    .filter((sheet) => !sheet.visible())
    .map((sheet) => sheet.name());
  if (!names.length) return;
  d.showDialog(
    TemplateNames.UnhideSheetTemplate,
    { names, selected: [names[0]] },
    (data) => {
      let lastRevealed: Worksheet | undefined;
      // The sheet list supplies selected names in the generic dialog binding.
      for (const name of data.selected as string[]) {
        const sheet = workbook.sheets.find(
          (candidate) => candidate.name() === name,
        );
        if (sheet && !sheet.visible()) {
          sheet.visible(true);
          lastRevealed = sheet;
        }
      }
      // TASK 110 (trial): after OK the workbook jumps to the sheet it just revealed.
      if (lastRevealed)
        workbook.setActiveSheetIndex(workbook.sheets.indexOf(lastRevealed));
      /* TASK 157 item 2 (k69/k70): like Hide, the Unhide dialog's OK clears the workbook history. */
      workbook.undoManager().clear();
      d.invalidate();
    },
  );
}
