// @vitest-environment jsdom
/*
 * TASK 160 — the Data-Validation alert transient recorded open in STATUS (TASK 156 "Differences
 * seen but NOT changed"): while the trial's invalid-entry alert is open the cell already holds
 * the rejected text — `getValue`/`getText` return it, dependent formulas recompute — but NOTHING
 * is announced, and Cancel rolls back silently. Re-measured 2026-12-02 on both sides of
 * apps/designer-compare (`?side=official|ours&embed=1&platform=win`, probe `.probe/t160/`):
 *  - Enter on an invalid commit: events [EditEnd, ValidationError] only; getValue = 99; the
 *    dependent SUM re-runs (534 -> 483); isEditing false, status Ready, no CellChanged /
 *    ValueChanged / RangeChanged, no undo entry;
 *  - alert Cancel: value 150 and the dependent 534 restored with NO event at all;
 *  - alert OK: the cell is restored silently and the editor reopens with the rejected text
 *    (isEditing true), again with no events.
 * The `editCell` COMMAND still refuses (task108-validation-edit pins that API half); the
 * preview write lives in the UI editor path (interaction.endEdit) and is undone by
 * validationRetry/validationCancel.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook, Events, DataValidation, ConditionalFormatting } =
  GC.Spread.Sheets;

interface Host {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  workbook: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sheet: any;
  view: {
    root: HTMLElement;
    editor: HTMLTextAreaElement;
    layout(): void;
    computeSlots(): void;
    interaction: {
      endEdit(ignore?: boolean): boolean;
      validationRetry(): void;
      validationCancel(): void;
    };
  };
}

function host(): Host {
  stubCanvas2d();
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  const view = (
    workbook as unknown as { _renderer(): Host['view'] }
  )._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  view.computeSlots();
  return { workbook, sheet, view };
}

const validator = (): { errorStyle(v: number): unknown } => {
  const v = DataValidation.createNumberValidator(
    ConditionalFormatting.ComparisonOperators.between,
    1,
    10,
  );
  v.errorStyle(0); // Stop
  return v as { errorStyle(v: number): unknown };
};

function rejectedCommit(h: Host, events: string[]): unknown {
  h.sheet.setValue(1, 1, 5); // B2 = 5
  h.sheet.setFormula(1, 2, 'B2*2'); // C2 = 10 (dependent)
  h.sheet.setDataValidator(1, 1, validator() as never);
  for (const name of [
    'EditEnd',
    'EditEnded',
    'CellChanged',
    'ValueChanged',
    'RangeChanged',
    'ValidationError',
  ])
    h.sheet.bind(Events[name as keyof typeof Events], () => events.push(name));
  h.sheet.setActiveCell(1, 1);
  h.sheet.startEdit(true);
  h.view.editor.value = '99'; // the battery types 99 — outside the 1..10 rule
  return h.view.interaction.endEdit();
}

describe('TASK 160: the DV alert commits-then-validates like the trial', () => {
  it('rejected commit: the cell shows 99 and the dependent recomputes, but only EditEnd + ValidationError fire', () => {
    const h = host();
    const events: string[] = [];
    expect(rejectedCommit(h, events)).toBe(false);
    expect(h.sheet.getValue(1, 1)).toBe(99); // trial: getValue returns the rejected text during the alert
    expect(h.sheet.getText(1, 1)).toBe('99');
    expect(h.sheet.getValue(1, 2)).toBe(198); // trial: the dependent SUM re-runs while the alert is open
    expect(events).toEqual(['EditEnd', 'ValidationError']); // no CellChanged / ValueChanged / RangeChanged / EditEnded
    expect(h.sheet.isEditing()).toBe(false); // trial: the editor closes, status Ready
    expect(h.view.editor.style.display).toBe('none');
    expect(h.workbook.undoManager().canUndo()).toBe(false); // the preview records no undo entry
  });

  it('alert Cancel rolls the preview back with NO event at all', () => {
    const h = host();
    const events: string[] = [];
    rejectedCommit(h, events);
    events.length = 0;
    h.view.interaction.validationCancel();
    expect(h.sheet.getValue(1, 1)).toBe(5);
    expect(h.sheet.getValue(1, 2)).toBe(10);
    expect(events).toEqual([]); // trial: Cancel announces nothing
    expect(h.sheet.isEditing()).toBe(false);
  });

  it('alert OK restores the cell silently and reopens the editor with the rejected text selected', () => {
    const h = host();
    const events: string[] = [];
    rejectedCommit(h, events);
    events.length = 0;
    h.view.interaction.validationRetry();
    expect(h.sheet.getValue(1, 1)).toBe(5); // trial: the cell is back to the old value…
    expect(h.sheet.getValue(1, 2)).toBe(10);
    expect(events).toEqual([]); // …with no events
    expect(h.sheet.isEditing()).toBe(true); // …and the editor is open again
    expect(h.view.editor.value).toBe('99');
  });

  it('after Retry a valid commit completes normally (the preview left no residue)', () => {
    const h = host();
    const events: string[] = [];
    rejectedCommit(h, events);
    h.view.interaction.validationRetry();
    h.view.editor.value = '6';
    expect(h.view.interaction.endEdit()).toBe(true);
    expect(h.sheet.getValue(1, 1)).toBe(6);
    expect(h.sheet.getValue(1, 2)).toBe(12);
    expect(h.workbook.undoManager().canUndo()).toBe(true); // the valid commit records a normal undo entry
  });

  it('a rejected preview survives nothing: a workbook reseed drops the pending validation too', async () => {
    const h = host();
    const events: string[] = [];
    rejectedCommit(h, events);
    await h.workbook.fromJSON(JSON.parse(JSON.stringify(h.workbook.toJSON())));
    events.length = 0;
    const reloaded = h.workbook.getSheet(0);
    h.view.interaction.validationCancel(); // the stale answer must not write into the reloaded sheet
    expect(reloaded.getValue(1, 1)).toBe(99); // the previewed value is whatever the JSON carried
    expect(events).toEqual([]);
  });
});
