/*
 * TASK 70 (measured on the trial in paired probes): the trial's selection events.
 * TASK 137 closes the last gap the comment below describes: the official fires NOTHING
 * public for `setSelection`/`setActiveCell`/`addSelection`/`clearSelection` — not even
 * LeaveCell/EnterCell — and after `clearSelection` the active cell reads (0,0). Only
 * interaction-driven selections (mouse click, Shift+arrow, the name box) fire `LeaveCell`,
 * `EnterCell`, `SelectionChanging` and `SelectionChanged`.
 * (Old note kept for history: Sheetsmith used to keep firing the events on the API path
 * too, marked with `byUser` so the Designer could cache the trial's "user selection only"
 * state — see `packages/spread-sheets-designer/src/commands/insert.ts` chartCommandsEnabled.)
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Events } = GC.Spread.Sheets;

type SelArgs = { byUser?: boolean };

function recorder(workbook: InstanceType<typeof Workbook>) {
  const fired: { event: string; byUser?: boolean }[] = [];
  for (const event of [
    Events.SelectionChanging,
    Events.SelectionChanged,
    Events.EnterCell,
    Events.LeaveCell,
  ] as const) {
    workbook.bind(event, (_e: unknown, args: SelArgs) =>
      fired.push({ event, byUser: args?.byUser }),
    );
  }
  return { fired, names: () => fired.map((x) => x.event).join(',') };
}

describe('selection events: byUser marking (trial parity)', () => {
  it('API setSelection/addSelection/clearSelection fire no public selection event (TASK 137 measured)', () => {
    const wb = new Workbook();
    const s = wb.getActiveSheet();
    const { fired } = recorder(wb);
    s.setSelection(2, 3, 4, 5);
    s.addSelection(8, 8, 1, 1);
    expect(fired).toHaveLength(0); // the trial fires no Changing/Changed/LeaveCell/EnterCell here
    expect(s.getSelections()).toHaveLength(2); // …but the state does change
    expect(s.getActiveRowIndex()).toBe(2); // setSelection moves the active cell silently
    expect(s.getActiveColumnIndex()).toBe(3);
    s.clearSelection();
    expect(fired).toHaveLength(0); // still nothing fired
    expect(s.getSelections()).toHaveLength(0);
    expect([s.getActiveRowIndex(), s.getActiveColumnIndex()]).toEqual([0, 0]); // TASK 137: official resets to (0,0)
  });

  it('API setActiveCell fires no LeaveCell/EnterCell and no selection event (TASK 137 measured)', () => {
    const wb = new Workbook();
    const { fired, names } = recorder(wb);
    wb.getActiveSheet().setActiveCell(4, 5);
    expect(names()).toBe(''); // official: a programmatic active-cell move is silent
    expect(fired).toHaveLength(0);
    const s = wb.getActiveSheet();
    expect([s.getActiveRowIndex(), s.getActiveColumnIndex()]).toEqual([4, 5]); // state moved
    expect(s.getSelections()[0]).toMatchObject({
      row: 4,
      col: 5,
      rowCount: 1,
      colCount: 1,
    });
  });

  it('marks interaction selections with byUser=true', () => {
    const wb = new Workbook();
    const s = wb.getActiveSheet();
    const { fired, names } = recorder(wb);
    s._userSetSelection(1, 1, 3, 2);
    s._userSetActiveCell(6, 2);
    s._setUserSelections([new GC.Spread.Sheets.Range(0, 0, 2, 2)], 0, 0);
    const changed = fired.filter(
      (entry) => entry.event === Events.SelectionChanged,
    );
    expect(changed).toHaveLength(3);
    expect(changed.every((entry) => entry.byUser === true)).toBe(true);
    expect(names()).toContain('LeaveCell');
    expect(s.getSelections()[0]).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 2,
      colCount: 2,
    });
  });

  it('deduplicates a user selection over the unchanged range (TASK 127 paired click probe)', () => {
    const wb = new Workbook();
    const s = wb.getActiveSheet();
    s._userSetSelection(3, 3, 1, 1);
    const { fired } = recorder(wb);
    s._userSetSelection(3, 3, 1, 1); // a click on the already-selected cell
    expect(
      fired.filter((entry) => entry.event === Events.SelectionChanged),
    ).toHaveLength(0);
    s._userSetSelection(4, 3, 1, 1); // a real move still fires
    expect(
      fired.filter((entry) => entry.event === Events.SelectionChanged),
    ).toHaveLength(1);
  });

  it('cancelling SelectionChanging on a user selection prevents the Changed event', () => {
    const wb = new Workbook();
    const s = wb.getActiveSheet();
    s.bind(Events.SelectionChanging, (_e: unknown, info) => {
      (info as { cancel: boolean }).cancel = true;
    });
    const { fired } = recorder(wb);
    s._userSetSelection(3, 3, 1, 1);
    expect(
      fired.filter((entry) => entry.event === Events.SelectionChanged),
    ).toHaveLength(0);
    expect(s.getSelections()[0]).toMatchObject({ row: 0, col: 0 });
  });
});
