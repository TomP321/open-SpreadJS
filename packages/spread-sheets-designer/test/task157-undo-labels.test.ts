// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 157 item 8 (`.probe/t157/k34-undo-labels.mjs`, `k35-undo-labels2.mjs`, `k36-border-labels.mjs`):
 * the 19.2.5 trial records the Home formatting commands in `undoManager().getUndoStack()` under
 * `Designer.*` names; our undo bridge records `__designerUndoable` and must LABEL the entry with the
 * trial name (`_historyCmd`). Every entry count, label and the undo/redo replay stay identical.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import { historyLabels, historyUndoSteps } from '../lib/ribbon/menus.tsx';
import { stubCanvas2d } from './canvas-stub.js';

function mountDesigner(): { d: any; sheet: any } {
  stubCanvas2d();
  (globalThis as any).ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 800 },
    clientHeight: { configurable: true, value: 500 },
  });
  document.body.appendChild(host);
  const d = new Designer(host) as any;
  const sheet = d.getWorkbook().getActiveSheet();
  for (let r = 0; r < 12; r++)
    for (let c = 0; c < 8; c++) sheet.setValue(r, c, r * 10 + c + 1);
  sheet.setSelection(3, 3, 1, 1);
  d.getWorkbook().undoManager().clear();
  return { d, sheet };
}

const cmds = (d: any) =>
  d
    .getWorkbook()
    .undoManager()
    .getUndoStack()
    .map((x: any) => x.cmd);
const redoCmds = (d: any) =>
  d
    .getWorkbook()
    .undoManager()
    .getRedoStack()
    .map((x: any) => x.cmd);

describe('TASK 157: undo-stack labels match the trial (battery k34/k35)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
    document.body.innerHTML = '';
  });

  const CASES: [string, string][] = [
    ['fontWeight', 'Designer.setFontWeight'],
    ['fontItalic', 'Designer.setFontStyle'],
    ['fontUnderline', 'Designer.setUnderline'],
    ['mergeCenterButton', 'Designer.mergeCenter'],
    ['formatPercentage', 'Designer.setFormatter'],
    ['formatComma', 'Designer.setFormatter'],
    ['increaseDecimal', 'Designer.increaseDecimal'],
    ['decreaseDecimal', 'Designer.decreaseDecimal'],
    ['bottomBorder', 'Designer.setBorder'],
    ['wrapText', 'Designer.setWordWrap'],
    ['centerAlign', 'Designer.setHAlign'],
    ['rightAlign', 'Designer.setHAlign'],
    ['increaseIndent', 'Designer.setIndent'],
    ['decreaseIndent', 'Designer.setIndent'],
  ];
  for (const [command, label] of CASES) {
    it(`${command} records under ${label}`, () => {
      const mounted = mountDesigner();
      d = mounted.d;
      d.executeCommand(command, command);
      expect(cmds(d)).toEqual([label]);
      d.getWorkbook().undoManager().undo();
      expect(cmds(d)).toEqual([]);
      expect(redoCmds(d)).toEqual([label]);
      d.getWorkbook().undoManager().redo();
      expect(cmds(d)).toEqual([label]);
    });
  }

  it('the multi-step Home sequence keeps the trial order and undoes step by step', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    // the ribbon checkbox passes the NEXT state (TASK 90 A/B); a bare execute keeps the
    // trial's "materialise normal" semantics and is covered by the task75/task135 suites.
    for (const command of ['fontWeight', 'fontItalic', 'formatPercentage'])
      d.executeCommand(command, command, true);
    const sheet = mounted.sheet;
    expect(sheet.getStyle(3, 3)?.fontWeight).toBe('bold');
    expect(String(sheet.getStyle(3, 3)?.formatter ?? '')).toContain('%');
    expect(cmds(d)).toEqual([
      'Designer.setFontWeight',
      'Designer.setFontStyle',
      'Designer.setFormatter',
    ]);
    d.getWorkbook().undoManager().undo();
    expect(cmds(d)).toEqual([
      'Designer.setFontWeight',
      'Designer.setFontStyle',
    ]);
    d.getWorkbook().undoManager().undo();
    d.getWorkbook().undoManager().undo();
    expect(cmds(d)).toEqual([]);
    const style = sheet.getStyle(3, 3);
    expect(String(style?.fontWeight ?? 'null')).not.toBe('bold');
    expect(style?.formatter ?? null).toBe(null);
  });

  it('the Undo list rows carry the trial captions and depth+1 walk semantics (k98/k99)', () => {
    // `.probe/t157/k98-undo-final.mjs` (9 ops) and `k99-undo-distinct.mjs` (5 ops) measured on the
    // 19.2.5 trial with clicks dispatched straight on the row elements: the newest entry is the
    // TOP row, every row shows ITS OWN command's trial caption (Increase/Decrease Decimal and the
    // Percent/Comma styles all read "Format Cells"), and the row at display depth d undoes d+1.
    const nine = [
      'Designer.setFontWeight',
      'Designer.setFontStyle',
      'Designer.setUnderline',
      'Designer.mergeCenter',
      'Designer.setFormatter',
      'Designer.setFormatter',
      'Designer.increaseDecimal',
      'Designer.decreaseDecimal',
      'Designer.setWordWrap',
    ].map((cmd) => ({ cmd }));
    expect(historyLabels(nine)).toEqual([
      'Bold',
      'Italic',
      'Underline',
      'Merge Cells',
      'Format Cells',
      'Format Cells',
      'Format Cells',
      'Format Cells',
      'Wrap Text',
    ]);
    expect(
      [...nine]
        .reverse()
        .map((_, depth) => historyUndoSteps(nine, nine.length - 1 - depth)),
    ).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const five = [
      'Designer.setFontWeight',
      'Designer.setFontStyle',
      'Designer.setUnderline',
      'Designer.mergeCenter',
      'Designer.setWordWrap',
    ].map((cmd) => ({ cmd }));
    expect(historyLabels(five)).toEqual([
      'Bold',
      'Italic',
      'Underline',
      'Merge Cells',
      'Wrap Text',
    ]);
    expect(historyLabels(five).reverse()).toEqual([
      'Wrap Text',
      'Merge Cells',
      'Underline',
      'Italic',
      'Bold',
    ]);
  });
});
