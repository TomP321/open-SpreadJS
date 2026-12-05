// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 159 — Name Manager + message-box parity against the 19.2.5 trial.
 * Reference: live both-sides battery `.probe/t159/w10-nm-crud.json` and the stepwise dialog-stack
 * probe `.probe/t159/w11-dialogstack.json` (apps/designer-compare `?side=official` vs `?side=ours`).
 * The trial: the delete confirmation is a WARNING box with OK **and** Cancel (Cancel keeps the
 * name); a New/Edit dialog closes back onto the SAME parked Name Manager (no second one stacked);
 * the Refer-to prefill quotes a cell-reference-like sheet name (`='F159'!$A$1`).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  confirmDeleteName,
  deleteName,
  showNameManager,
  showNewName,
} from '../lib/designer-data-dialogs.ts';
import { definedNames } from '../lib/defined-names.ts';

function makeDesigner(sheetNames: string[] = ['Data']): {
  d: any;
  workbook: any;
  opened: any[];
  boxes: any[];
  repaints: number[];
} {
  const workbook = new GC.Spread.Sheets.Workbook(undefined, {
    sheetCount: Math.max(1, sheetNames.length),
  });
  sheetNames.forEach((name, i) => workbook.getSheet(i).name(name));
  const opened: any[] = [];
  const boxes: any[] = [];
  const repaints: number[] = [];
  const d: any = {
    gc: GC,
    resources: {},
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    invalidateNow: () => repaints.push(1),
    dialog: null as any,
    _dialogBelow: [] as any[],
    showDialog: (
      name: string,
      data: any,
      success: (data: any) => void,
      error?: (e: any) => void,
      valid?: (data: any) => boolean,
    ) => {
      // Mirror the real TASK 148 plumbing: the open dialog parks below a newly shown one.
      if (d.dialog && !d._dialogBelow.includes(d.dialog))
        d._dialogBelow.push(d.dialog);
      const record = { name, data, ok: success, error, valid };
      opened.push(record);
      d.dialog = { name, data, success, error, valid };
    },
    closeDialog: (name: string, submit: boolean) => {
      if (d.dialog?.name !== name) return;
      d.dialog = null;
      if (!d._dialogBelow.length) return;
      const below = d._dialogBelow.pop();
      d.dialog = below;
      if (!submit) below.error?.(new Error('Cancelled'));
    },
    showMessageBox: (
      text: string,
      title: string,
      icon: number,
      success?: (result: number) => void,
      _err?: unknown,
      buttons?: number,
    ) => {
      boxes.push({ text, title, icon, buttons, success });
    },
  };
  return { d, workbook, opened, boxes, repaints };
}

describe('TASK 159 Name Manager dialog flows (trial parity)', () => {
  it('the delete confirmation is the warning icon with OK + Cancel (trial: ["OK","Cancel"]); Cancel keeps the name, OK removes it', () => {
    const { d, workbook, boxes } = makeDesigner();
    workbook.addCustomName('Sales', 'Data!$A$1', 0, 0);
    showNameManager(d);
    const entry = definedNames(workbook).find((item) => item.name === 'Sales')!;
    confirmDeleteName(d, entry.id);
    const box = boxes[0];
    // icon 2 = MessageBoxIcon.warning, buttons 1 = MessageBoxButtons.okCancel (probe
    // `.probe/t159/w10-nm-crud.json` del_confirm: the trial box has OK and Cancel).
    expect(box.icon).toBe(2);
    expect(box.buttons).toBe(1);
    expect(box.title).toBe('SpreadJS Designer');
    expect(box.text).toBe('Are you sure you want to delete the name Sales?');
    box.success!(4); // Cancel result
    expect(workbook.getCustomName('Sales')).toBeTruthy();
    box.success!(1); // OK result
    expect(workbook.getCustomName('Sales')).toBeFalsy();
  });

  it('deleting from the open Name Manager repaints it in place instead of stacking a second one (w11)', () => {
    const { d, workbook, opened, repaints } = makeDesigner();
    workbook.addCustomName('Sales', 'Data!$A$1', 0, 0);
    showNameManager(d);
    const before = opened.length;
    deleteName(
      d,
      definedNames(workbook).find((item) => item.name === 'Sales')!.id,
    );
    expect(opened.length).toBe(before); // no re-show
    expect(repaints.length).toBeGreaterThan(0);
    expect(d.dialog?.name).toBe('nameManagerDialogTemplate');
  });

  it('New Name OK leaves the SAME parked Name Manager open (no third dialog opened, w11 after_add_ok)', () => {
    const { d, workbook, opened } = makeDesigner();
    showNameManager(d);
    d.dialog.data.selected = '';
    showNewName(d);
    const newName = opened[opened.length - 1];
    expect(newName.name).toBe('newNameTemplate');
    newName.ok({
      name: 'Sales',
      refersTo: '=Data!$A$1',
      scope: 'Workbook',
      comment: '',
    });
    // TASK 159 (w11 official: after_add_ok = ONE Name Manager): OK must not open another one.
    expect(opened.length).toBe(2);
    expect(workbook.getCustomName('Sales')).toBeTruthy();
  });

  it("the Refer-to prefill quotes a cell-reference-like sheet name like the trial (='F159'!$A$1) but not Sheet1/Data2", () => {
    const { d, workbook, opened } = makeDesigner(['F159']);
    const sheet = workbook.getSheet(0);
    sheet.setActiveCell(0, 0);
    sheet.setSelection(-1, -1, -1, -1, 1);
    showNewName(d);
    expect(opened[0].data.refersTo).toBe("='F159'!$A$1");
    sheet.name('Sheet1');
    opened.length = 0;
    showNewName(d);
    expect(opened[0].data.refersTo).toBe('=Sheet1!$A$1');
    sheet.name('Data2');
    opened.length = 0;
    showNewName(d);
    expect(opened[0].data.refersTo).toBe('=Data2!$A$1');
    sheet.name('My Data');
    opened.length = 0;
    showNewName(d);
    expect(opened[0].data.refersTo).toBe("='My Data'!$A$1");
  });

  it('a 1x1 selection prefills COLLAPSED (=$B$2, never $B$2:$B$2) and a range prefills the whole selection', () => {
    const { d, opened } = makeDesigner(['Data']);
    const sheet = d.getWorkbook().getSheet(0);
    sheet.setActiveCell(1, 1);
    sheet.setSelection(1, 1, 1, 1);
    showNewName(d);
    expect(opened[0].data.refersTo).toBe('=Data!$B$2');
    opened.length = 0;
    sheet.setSelection(1, 1, 4, 2);
    showNewName(d);
    expect(opened[0].data.refersTo).toBe('=Data!$B$2:$C$5');
  });
});
