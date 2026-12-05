// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 158 item 1/4 — outline chords and the Subtotal guard, encoded from the trial
 * (`.probe/t158/p8.json`, `.probe/t158/probe-official4.mjs`):
 *  - Shift+Alt+Right groups the selected FULL rows (or columns), Shift+Alt+Left ungroups;
 *    a plain cell selection stays untouched.
 *  - The Group/Ungroup ribbon MAIN halves are inert (the trial does nothing there too).
 *  - Subtotal on a single-row selection answers with the trial's message box BEFORE
 *    any dialog: "This can't be applied to the selected range. Select more than one row
 *    for range and try again." (title "SpreadJS Designer").
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';

import { designerOutlineChord } from '../lib/app-helpers.ts';

const S = GC.Spread.Sheets as any;

function makeDesigner(rows = 8): any {
  const workbook = new S.Workbook();
  const sheet = workbook.getActiveSheet();
  for (let r = 0; r < rows; r++) sheet.setValue(r, 0, r);
  const d = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    resources: {},
    messages: [] as { text: string; title: string; icon: unknown }[],
    showMessageBox(text: string, title: string, icon: unknown): void {
      this.messages.push({ text, title, icon });
    },
    dialogs: 0,
    showDialog(): void {
      (this as unknown as { dialogs: number }).dialogs += 1;
    },
  };
  return { d, sheet, workbook };
}

function chord(key: string, opts: Partial<KeyboardEvent> = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    shiftKey: true,
    altKey: true,
    ...opts,
  });
  return event;
}

describe('TASK 158: Shift+Alt+Right/Left outline chords (trial parity)', () => {
  let d: any;
  let sheet: any;
  beforeEach(() => {
    ({ d, sheet } = makeDesigner());
  });

  const levels = (n = 8) =>
    Array.from({ length: n }, (_, i) => sheet.rowOutlines.getLevel(i));

  it('groups full-row selections on Shift+Alt+Right and ungroups on Shift+Alt+Left', () => {
    sheet.setSelection(1, -1, 3, -1, S.SheetArea.viewport);
    const right = chord('ArrowRight');
    expect(designerOutlineChord(d, right)).toBe(true);
    expect(right.defaultPrevented).toBe(true);
    expect(levels()).toEqual([-1, 0, 0, 0, -1, -1, -1, -1]);
    const left = chord('ArrowLeft');
    designerOutlineChord(d, left);
    expect(levels()).toEqual(Array(8).fill(-1));
  });

  it('groups and ungroups full-column selections', () => {
    sheet.setSelection(-1, 2, -1, 2, S.SheetArea.viewport);
    designerOutlineChord(d, chord('ArrowRight'));
    const cols = Array.from({ length: 6 }, (_, i) =>
      sheet.columnOutlines.getLevel(i),
    );
    expect(cols).toEqual([-1, -1, 0, 0, -1, -1]);
    designerOutlineChord(d, chord('ArrowLeft'));
    expect(
      Array.from({ length: 6 }, (_, i) => sheet.columnOutlines.getLevel(i)),
    ).toEqual(Array(6).fill(-1));
  });

  it('leaves plain cell selections alone (the trial is inert there)', () => {
    sheet.setSelection(1, 1, 3, 3, S.SheetArea.viewport);
    designerOutlineChord(d, chord('ArrowRight'));
    expect(levels()).toEqual(Array(8).fill(-1));
    expect(
      Array.from({ length: 6 }, (_, i) => sheet.columnOutlines.getLevel(i)),
    ).toEqual(Array(6).fill(-1));
  });

  it('ignores chords without Shift+Alt or with the command modifier, and other arrows', () => {
    sheet.setSelection(1, 0, 3, sheet.getColumnCount(), S.SheetArea.viewport);
    expect(
      designerOutlineChord(
        d,
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true,
          cancelable: true,
          shiftKey: true,
        }),
      ),
    ).toBe(false);
    expect(
      designerOutlineChord(
        d,
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true,
          cancelable: true,
          altKey: true,
        }),
      ),
    ).toBe(false);
    expect(designerOutlineChord(d, chord('ArrowUp'))).toBe(false);
    expect(levels()).toEqual(Array(8).fill(-1));
  });
});

describe('TASK 158: Subtotal guard (trial parity)', () => {
  it('answers the trial message box for a single-row selection and opens no dialog', async () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(0, 0, 1, 1, S.SheetArea.viewport);
    const { showSubtotal } = await import('../lib/designer-data-dialogs.ts');
    showSubtotal(d);
    expect(d.dialogs).toBe(0);
    expect(d.messages).toHaveLength(1);
    expect(d.messages[0].text).toBe(
      "This can't be applied to the selected range. Select more than one row for range and try again.",
    );
    expect(d.messages[0].title).toBe('SpreadJS Designer');
  });

  it('opens the dialog when the selection spans more than one row', async () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(0, 0, 5, 2, S.SheetArea.viewport);
    const { showSubtotal } = await import('../lib/designer-data-dialogs.ts');
    showSubtotal(d);
    expect(d.messages).toHaveLength(0);
    expect(d.dialogs).toBe(1);
  });
});
