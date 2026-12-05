/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 108 item 2 — Goal Seek (Data tab > What-If Analysis).
 *
 * Trial behaviour measured black-box on apps/designer-compare `?side=official`:
 *  - the search targets the dialog's "Set cell" field (the old handler solved the ACTIVE
 *    cell instead) and the trial converges on SUM(B2:E2)=600 by B2 in a couple of
 *    iterations (answer 150; the old proportional 1%-of-residual step needed ~460
 *    iterations and failed the 200-iteration default);
 *  - OK with a non-formula "Set cell" answers the message box "Cell must contain a
 *    formula." (title "Goal Seek") and keeps the dialog open;
 *  - after the run the trial shows a "Goal Seek Status" dialog:
 *    "Goal Seeking with Cell $H$2 found a solution." / "... may not have found a
 *    solution." + Target value: / Current value: rows;
 *  - a failed search is rolled back when the status dialog closes.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { showGoalSeek } from '../lib/designer-data-dialogs.ts';

function makeDesigner(workbook: GC.Spread.Sheets.Workbook): any {
  const d: any = {
    gc: GC,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    opened: [] as {
      name: string;
      data: any;
      ok: (data: any) => void;
      err?: (error: unknown) => void;
      valid?: (data: any) => boolean;
    }[],
    messages: [] as { text: string; title: string }[],
    showMessageBox: (text: string, title: string) => {
      d.messages.push({ text: String(text), title: String(title) });
      return 1;
    },
    showDialog: (
      name: string,
      data: any,
      ok: (data: any) => void,
      err?: (error: unknown) => void,
      valid?: (data: any) => boolean,
    ) => {
      d.opened.push({ name, data, ok, err, valid });
    },
  };
  return d;
}

function closeGoalDialog(d: any, values: Record<string, unknown>): void {
  const dialog = d.opened.shift()!;
  expect(dialog.name).toBe('GoalSeekDialogTemplate');
  if (dialog.valid && dialog.valid(values) === false) return; // the dialog stays open
  dialog.ok(values);
}

function makeSheet(): {
  wb: GC.Spread.Sheets.Workbook;
  sheet: GC.Spread.Sheets.Worksheet;
} {
  const wb = new GC.Spread.Sheets.Workbook();
  const sheet = wb.getActiveSheet();
  sheet.setValue(1, 0, 5); // A2
  sheet.setValue(2, 0, 7); // A3
  sheet.setFormula(4, 0, 'SUM(A2:A3)'); // A5
  return { wb, sheet };
}

describe('Designer Goal Seek (TASK 108)', () => {
  it('solves the dialog "Set cell" — not the active cell — and opens the status dialog', async () => {
    const { wb, sheet } = makeSheet();
    const d = makeDesigner(wb);
    sheet.setActiveCell(30, 3); // active cell is NOT A5: the old handler solved the wrong cell
    showGoalSeek(d);
    closeGoalDialog(d, {
      formulaCell: '$A$5',
      goal: '1000',
      changingCell: 'A2',
      maxIterations: 200,
      tolerance: 0.001,
    });
    await new Promise((resolve) => setTimeout(resolve, 0)); // the solver resolves through a microtask
    const status = d.opened.shift()!;
    expect(status.name).toBe('GoalSeekStatusDialogTemplate');
    expect(status.data.goalSeekMessage).toBe(
      'Goal Seeking with Cell $A$5 found a solution.',
    );
    expect(status.data.goalSeekTarget).toBe('1000');
    expect(Number(sheet.getValue(1, 0))).toBeCloseTo(993, 6); // 1000 - 7
    expect(status.data.goalSeekCurrent).toBe(String(sheet.getValue(4, 0)));
  });

  it('answers "Cell must contain a formula." and keeps the dialog open for a non-formula Set cell', () => {
    const { wb, sheet } = makeSheet();
    const d = makeDesigner(wb);
    showGoalSeek(d);
    closeGoalDialog(d, {
      formulaCell: '$A$2',
      goal: '9',
      changingCell: 'A2',
      maxIterations: 200,
      tolerance: 0.001,
    });
    expect(d.messages).toEqual([
      { text: 'Cell must contain a formula.', title: 'Goal Seek' },
    ]);
    expect(d.opened).toHaveLength(0); // no status dialog; the Goal Seek dialog stays open
    expect(Number(sheet.getValue(1, 0))).toBe(5); // untouched
  });

  it('runs the trial validation chain: formula cell, then numeric goal, then the changing reference', () => {
    const { wb, sheet } = makeSheet();
    const d = makeDesigner(wb);
    // The dialog stays open on a validation failure; each attempt re-opens it in the harness.
    showGoalSeek(d);
    closeGoalDialog(d, {
      formulaCell: '$A$5',
      goal: '',
      changingCell: 'A2',
      maxIterations: 200,
      tolerance: 0.001,
    });
    expect(d.messages).toEqual([
      {
        text: 'Your entry cannot be used. An integer or decimal number may be required.',
        title: 'Goal Seek',
      },
    ]);
    expect(d.opened).toHaveLength(0);
    showGoalSeek(d);
    closeGoalDialog(d, {
      formulaCell: '$A$5',
      goal: 'xyz',
      changingCell: 'A2',
      maxIterations: 200,
      tolerance: 0.001,
    });
    expect(d.messages[1]).toEqual({
      text: 'Your entry cannot be used. An integer or decimal number may be required.',
      title: 'Goal Seek',
    });
    showGoalSeek(d);
    closeGoalDialog(d, {
      formulaCell: '$A$5',
      goal: '9',
      changingCell: '',
      maxIterations: 200,
      tolerance: 0.001,
    });
    expect(d.messages[2]).toEqual({
      text: "Reference isn't valid.",
      title: 'Goal Seek',
    });
    expect(d.opened).toHaveLength(0); // nothing ran
    expect(Number(sheet.getValue(1, 0))).toBe(5); // A2 untouched
  });

  it('rolls the changing cell back when no solution exists (trial probe)', async () => {
    const { wb, sheet } = makeSheet();
    sheet.setFormula(7, 7, 'SUM($C$20:$C$21)'); // H8 ignores H9
    const d = makeDesigner(wb);
    showGoalSeek(d);
    closeGoalDialog(d, {
      formulaCell: '$H$8',
      goal: '1000',
      changingCell: 'H9',
      maxIterations: 30,
      tolerance: 0.001,
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    const status = d.opened.shift()!;
    expect(status.name).toBe('GoalSeekStatusDialogTemplate');
    expect(status.data.goalSeekMessage).toBe(
      'Goal Seeking with Cell $H$8 may not have found a solution.',
    );
    status.ok({});
    expect(Number(sheet.getValue(8, 7))).toBe(0); // H9 restored (was empty)
  });
});

describe('CalcEngine.goalSeek (TASK 108)', () => {
  it('converges on a linear goal within the default 200 iterations', () => {
    const { sheet } = makeSheet();
    // The contract's IGoalSeekOptions marks every member required, but our goalSeek defaults
    // them (200 / 0.001); the assertion keeps the DEFAULT path under test.
    const ok = GC.Spread.Sheets.CalcEngine.goalSeek!(
      sheet,
      1,
      0,
      sheet,
      4,
      0,
      1000,
      {} as NonNullable<
        Parameters<NonNullable<typeof GC.Spread.Sheets.CalcEngine.goalSeek>>[7]
      >,
    );
    expect(ok).toBe(true);
    expect(Number(sheet.getValue(1, 0))).toBeCloseTo(993, 6);
  });

  it('answers false (and reports it through the callback) when the formula ignores the cell', () => {
    const wb = new GC.Spread.Sheets.Workbook();
    const sheet = wb.getActiveSheet();
    sheet.setFormula(5, 5, 'SUM($C$1:$C$2)');
    sheet.setValue(9, 9, 1);
    const iterations: number[] = [];
    const ok = GC.Spread.Sheets.CalcEngine.goalSeek!(
      sheet,
      9,
      9,
      sheet,
      5,
      5,
      1000,
      {
        maximumIterations: 200,
        callback: (info: any) => {
          iterations.push(info.currentIteration);
          return false;
        },
      } as NonNullable<
        Parameters<NonNullable<typeof GC.Spread.Sheets.CalcEngine.goalSeek>>[7]
      >,
    );
    expect(ok).toBe(false);
    expect(iterations).toHaveLength(200); // the trial keeps iterating until the maximum
  });

  it('reports success immediately when the goal is already met', () => {
    const { sheet } = makeSheet();
    expect(
      GC.Spread.Sheets.CalcEngine.goalSeek!(
        sheet,
        1,
        0,
        sheet,
        4,
        0,
        12,
        {} as NonNullable<
          Parameters<
            NonNullable<typeof GC.Spread.Sheets.CalcEngine.goalSeek>
          >[7]
        >,
      ),
    ).toBe(true);
    expect(Number(sheet.getValue(1, 0))).toBe(5); // not moved
  });
});
