// @vitest-environment jsdom
/*
 * TASK 160 — the Data-Validation alert answers routed through the message box (both-sides probe
 * on apps/designer-compare, probe `.probe/t160/`):
 *  - alert Cancel (the button, result 4, and the ×/Escape 0) is a CANCEL: the trial restores the
 *    cell and leaves the editor closed. Our closeMessageBox used to route the Cancel BUTTON to
 *    the SUCCESS callback, so clicking Cancel ran the retry path (the editor reopened) — a real
 *    user-visible difference the old flow hid (the editor was open either way).
 *  - alert OK retries: the trial restores the cell silently and reopens the editor with the
 *    rejected text (isEditing true).
 * Together with the core preview (packages/spread-sheets/test/task160-dv-transient.test.ts) this
 * pins the trial's commit-then-validate alert flow end-to-end through the Designer.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/main.ts';
import { MessageBoxButtons } from '../lib/types.ts';
import { stubCanvas2d } from './canvas-stub.js';

function makeDesigner(): any {
  stubCanvas2d();
  (globalThis as any).ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
  const host = document.createElement('div');
  document.body.appendChild(host);
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 1200 },
    clientHeight: { configurable: true, value: 700 },
  });
  return new Designer(host);
}

describe('TASK 160: message-box Cancel is routed as a cancel (not a success)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('closeMessageBox(4) (the Cancel button) fires the error callback; 1 fires success(1)', () => {
    const d = makeDesigner();
    const ok: number[] = [];
    let errors = 0;
    d.showMessageBox(
      'Text',
      'Title',
      3,
      (result: number) => {
        ok.push(result);
      },
      () => {
        errors += 1;
      },
      MessageBoxButtons.okCancel,
    );
    d.closeMessageBox(4); // the Cancel button result
    expect(ok).toEqual([]);
    expect(errors).toBe(1);
    d.showMessageBox(
      'Text',
      'Title',
      3,
      (result: number) => {
        ok.push(result);
      },
      () => {
        errors += 1;
      },
      MessageBoxButtons.okCancel,
    );
    d.closeMessageBox(1); // OK
    expect(ok).toEqual([1]);
    expect(errors).toBe(1);
    d.destroy();
  });

  it('a yesNoCancel Cancel also resolves through the error path (File-modified abort semantics)', () => {
    const d = makeDesigner();
    let answer = -1;
    d.showMessageBox(
      'Save changes?',
      'SpreadJS Designer',
      2,
      (result: number) => {
        answer = result;
      },
      () => {
        answer = 0;
      },
      MessageBoxButtons.yesNoCancel,
    );
    d.closeMessageBox(4);
    expect(answer).toBe(0); // abort — as before (the old success(4) callers all treated 4 as abort)
    d.destroy();
  });
});

describe('TASK 160: the DV alert Cancel/OK answers drive the trial flow through the Designer', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const setup = (d: any): any => {
    const sheet = d.getWorkbook().getActiveSheet();
    const dv = GC.Spread.Sheets.DataValidation.createNumberValidator(
      GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators.between,
      1,
      10,
    );
    dv.errorStyle(GC.Spread.Sheets.DataValidation.ErrorStyle.stop);
    sheet.setDataValidator(0, 0, dv as never);
    sheet.setValue(0, 0, 5);
    return sheet;
  };

  const reject = (d: any, sheet: any): void => {
    sheet.setActiveCell(0, 0);
    sheet.startEdit(true);
    const view = (sheet as any)._view();
    (view.editor as HTMLTextAreaElement).value = '99';
    expect(view.interaction.endEdit()).toBe(false);
    expect(d.messageBox).toBeTruthy(); // the alert is up
    expect(sheet.getValue(0, 0)).toBe(99); // preview while the alert is open (trial)
  };

  it('alert Cancel restores the cell and keeps the editor closed', () => {
    const d = makeDesigner();
    const sheet = setup(d);
    reject(d, sheet);
    d.closeMessageBox(4); // the Cancel button
    expect(sheet.getValue(0, 0)).toBe(5);
    expect(sheet.isEditing()).toBe(false); // trial: Cancel closes everything
    expect(d.messageBox).toBeNull();
    d.destroy();
  });

  it('alert OK restores the cell and reopens the editor with the rejected text', () => {
    const d = makeDesigner();
    const sheet = setup(d);
    reject(d, sheet);
    d.closeMessageBox(1); // OK
    expect(sheet.getValue(0, 0)).toBe(5);
    expect(sheet.isEditing()).toBe(true); // trial: retry reopens the edit with '99'
    expect((sheet as any)._view().editor.value).toBe('99');
    sheet.endEdit(true); // Escape-equivalent cleanup
    d.destroy();
  });
});
