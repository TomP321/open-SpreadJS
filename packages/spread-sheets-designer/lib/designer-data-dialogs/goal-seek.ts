import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet, topCell } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';
import { columnName, columnIndexOf } from './column-reference.ts';

export function showGoalSeek(d: Designer): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const cellMatch = (raw: string): { row: number; col: number } | null => {
    const m = String(raw ?? '')
      .trim()
      .match(/^\$?([A-Za-z]{1,3})\$?(\d+)$/);
    if (!m) return null;
    const cellCol = columnIndexOf(m[1]!.replace(/\$/g, ''));
    const cellRow = Number(m[2]) - 1;
    return cellCol >= 0 && cellRow >= 0 ? { row: cellRow, col: cellCol } : null;
  };
  d.showDialog(
    TemplateNames.GoalSeekDialogTemplate ?? 'GoalSeekDialogTemplate',
    {
      formulaCell: `$${columnName(col)}$${row + 1}`,
      goal: '',
      changingCell: '',
      maxIterations: 200,
      tolerance: 0.001,
    },
    (data) => {
      const target = cellMatch(String(data.formulaCell ?? ''));
      const changing = cellMatch(String(data.changingCell ?? ''));
      const goal = Number(data.goal ?? '');
      const maximumIterations = Number(data.maxIterations ?? 200) || 200;
      const tolerance = Number(data.tolerance ?? 0.001) || 0.001;
      const gp = d.gc.Spread.Sheets.CalcEngine?.goalSeek;
      if (!gp)
        throw new Error(
          messageText(d, 'goalSeekUnavailable', 'Goal Seek is not available'),
        );
      // Same chain as the validator above (the trial keeps its dialog open on every failure);
      // a caller that submits straight through — e.g. the TASK 68 harness via `closeDialog` —
      // must see the same message box, so these throw instead of returning silently.
      if (!target)
        throw new Error(
          messageText(d, 'goalSeekReferenceInvalid', "Reference isn't valid."),
        );
      if (String(sheet.getFormula(target.row, target.col) ?? '') === '')
        throw new Error(
          messageText(
            d,
            'goalSeekFormulaCellRequired',
            'Cell must contain a formula.',
          ),
        );
      if (String(data.goal ?? '').trim() === '' || !Number.isFinite(goal))
        throw new Error(
          messageText(
            d,
            'goalSeekNumericEntry',
            'Your entry cannot be used. An integer or decimal number may be required.',
          ),
        );
      if (!changing)
        throw new Error(
          messageText(d, 'goalSeekReferenceInvalid', "Reference isn't valid."),
        );
      // TASK 108 (trial probe): the search targets the dialog's "Set cell" (not the active
      // cell); the changing cell is restored when the trial could not reach the goal.
      const keep = sheet.getValue(changing.row, changing.col);
      // The contract's IGoalSeekOptions marks every member required; the dialog needs no
      // per-iteration progress, so `callback` is asserted away and our goalSeek defaults it.
      const result = gp(
        sheet,
        changing.row,
        changing.col,
        sheet,
        target.row,
        target.col,
        goal,
        { maximumIterations, tolerance } as unknown as Parameters<typeof gp>[7],
      );
      void Promise.resolve(result).then((succeeded) => {
        const current = Number(sheet.getValue(target.row, target.col));
        // The trial shows the (still changed) value in the status dialog and rolls the changing
        // cell back only when the dialog closes on a failure (probe: B7 stayed huge while open).
        const restore = (): void => {
          if (!succeeded) {
            sheet.setValue(changing.row, changing.col, keep);
            d.invalidate();
          }
        };
        d.showDialog(
          TemplateNames.GoalSeekStatusDialogTemplate ??
            'GoalSeekStatusDialogTemplate',
          {
            goalSeekMessage: messageText(
              d,
              succeeded ? 'goalSeekFoundMessage' : 'goalSeekNoSolutionMessage',
              succeeded
                ? 'Goal Seeking with Cell {0} found a solution.'
                : 'Goal Seeking with Cell {0} may not have found a solution.',
              [String(data.formulaCell)],
            ),
            goalSeekTargetValue: messageText(
              d,
              'goalSeekTargetValue',
              'Target value:',
            ),
            goalSeekCurrentValue: messageText(
              d,
              'goalSeekCurrentValue',
              'Current value:',
            ),
            goalSeekTarget: String(goal),
            goalSeekCurrent: String(current),
          },
          restore,
          restore,
        );
        d.invalidate();
      });
    },
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(dialogErrorMessage(error) ?? error),
          messageText(d, 'goalSeek', 'Goal Seek'),
          3,
        );
    },
    (data) => {
      // Trial validation chain (TASK 108 probe on `?side=official`, three boxes, all titled
      // "Goal Seek", dialog stays open): Set cell without a formula -> `Cell must contain a
      // formula.`; To value empty/non-numeric -> `Your entry cannot be used. An integer or
      // decimal number may be required.`; changing cell empty/invalid -> `Reference isn't valid.`
      // The trial renders these three with the yellow warning triangle (icon type 2), not the red error.
      const target = cellMatch(String(data.formulaCell ?? ''));
      if (
        !target ||
        String(sheet.getFormula(target.row, target.col) ?? '') === ''
      ) {
        d.showMessageBox(
          messageText(
            d,
            'goalSeekFormulaCellRequired',
            'Cell must contain a formula.',
          ),
          messageText(d, 'goalSeek', 'Goal Seek'),
          2,
        );
        return false;
      }
      const goalRaw = String(data.goal ?? '').trim();
      if (goalRaw === '' || !Number.isFinite(Number(goalRaw))) {
        d.showMessageBox(
          messageText(
            d,
            'goalSeekNumericEntry',
            'Your entry cannot be used. An integer or decimal number may be required.',
          ),
          messageText(d, 'goalSeek', 'Goal Seek'),
          2,
        );
        return false;
      }
      if (!cellMatch(String(data.changingCell ?? ''))) {
        d.showMessageBox(
          messageText(d, 'goalSeekReferenceInvalid', "Reference isn't valid."),
          messageText(d, 'goalSeek', 'Goal Seek'),
          2,
        );
        return false;
      }
      return true;
    },
  );
}
