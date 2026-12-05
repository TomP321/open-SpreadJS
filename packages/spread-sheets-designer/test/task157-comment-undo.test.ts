// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 157 items 5/6/8 — the comment and hyperlink undo contract of the 19.2.5 trial, measured live
 * with real mouse/keyboard (`.probe/t157/k44-comment-link.mjs`, `k49-undo-semantics.mjs`,
 * `k53-ribbon-comments.mjs`, `k55-comment-undo.mjs`):
 *
 *  comment cycle (Insert Comment -> type -> Escape, Edit Comment -> type -> Escape, Delete Comment):
 *    undo = ["gc.spread.contextMenu.insertComment","changeComment","changeComment",
 *            "gc.spread.contextMenu.deleteComment"]
 *    one Ctrl+Z each: text "note one +two" -> "note one" -> "" -> comment gone (state 2 kept),
 *    and the comment comes back with a further undo of the insert;
 *  hyperlink cycle (Hyperlink dialog OK, then the cell menu's Remove Hyperlink):
 *    undo = ["Designer.setHyperlink","Designer.removeHyperlink"], both steps undoable.
 *
 * The comment entries come from the menu's core-command dispatch (`context-menu-items.ts`) and the
 * editor commit recorder (`designer-events.ts`, `CommentChanged` propertyName 'text'); the hyperlink
 * labels from the Designer's undo bridge (`designer-undo.ts`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.js';

function mountDesigner(): { d: any; sheet: any; wb: any } {
  stubCanvas2d();
  (globalThis as any).ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 1200 },
    clientHeight: { configurable: true, value: 800 },
  });
  document.body.appendChild(host);
  const d = new Designer(host) as any;
  const wb = d.getWorkbook();
  const sheet = wb.getActiveSheet();
  for (let r = 0; r < 14; r++)
    for (let c = 0; c < 8; c++) sheet.setValue(r, c, r * 10 + c + 1);
  sheet.setSelection(3, 3, 1, 1);
  wb.undoManager().clear();
  return { d, sheet, wb };
}

const cmds = (d: any) =>
  d
    .getWorkbook()
    .undoManager()
    .getUndoStack()
    .map((x: any) => x.cmd);
const note = (sheet: any) => {
  const c = sheet.getRange(3, 3, 1, 1).comment();
  return c ? c.text() : null;
};
/** The exact option shape `context-menu-items.ts` sends for its comment rows. */
const menuCmd = (d: any, cmd: string, extra: Record<string, unknown> = {}) =>
  d
    .getWorkbook()
    .commandManager()
    .execute({
      cmd,
      sheetName: d.getWorkbook().getActiveSheet().name(),
      row: 3,
      col: 3,
      viaDesigner: true,
      _historyCmd: extra.historyCmd,
      ...(extra.options ?? {}),
    });

describe('TASK 157: comment undo cycle matches the trial (k44/k49/k53/k55)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
    document.body.innerHTML = '';
  });

  it('Insert Comment records `gc.spread.contextMenu.insertComment` and the commit records `changeComment`', () => {
    const m = mountDesigner();
    d = m.d;
    menuCmd(d, 'insertComment', {
      historyCmd: 'gc.spread.contextMenu.insertComment',
    });
    expect(note(m.sheet)).toBe('');
    expect(cmds(d)).toEqual(['gc.spread.contextMenu.insertComment']);
    menuCmd(d, 'changeComment', {
      historyCmd: 'changeComment',
      options: { text: 'note one', previous: '' },
    });
    expect(note(m.sheet)).toBe('note one');
    expect(cmds(d)).toEqual([
      'gc.spread.contextMenu.insertComment',
      'changeComment',
    ]);
  });

  it('the full cycle keeps the trial stack and undoes exactly one step at a time', () => {
    const m = mountDesigner();
    d = m.d;
    const um = m.wb.undoManager();
    menuCmd(d, 'insertComment', {
      historyCmd: 'gc.spread.contextMenu.insertComment',
    });
    menuCmd(d, 'changeComment', {
      historyCmd: 'changeComment',
      options: { text: 'note one', previous: '' },
    });
    menuCmd(d, 'changeComment', {
      historyCmd: 'changeComment',
      options: { text: 'note one +two', previous: 'note one' },
    });
    menuCmd(d, 'deleteComment', {
      historyCmd: 'gc.spread.contextMenu.deleteComment',
    });
    expect(cmds(d)).toEqual([
      'gc.spread.contextMenu.insertComment',
      'changeComment',
      'changeComment',
      'gc.spread.contextMenu.deleteComment',
    ]);
    expect(note(m.sheet)).toBe(null);
    um.undo();
    expect(note(m.sheet)).toBe('note one +two'); // trial k55 A_undo1
    um.undo();
    expect(note(m.sheet)).toBe('note one'); // k55 A_undo2
    um.undo();
    expect(note(m.sheet)).toBe(''); // k55 A_undo3: the empty comment the insert created
    um.undo();
    expect(note(m.sheet)).toBe(null); // k55 A_undo4: the comment itself is gone
    expect(cmds(d)).toEqual([]);
  });

  it('the editor recorder (CommentChanged text) produces the same entry as the menu path', () => {
    const m = mountDesigner();
    d = m.d;
    menuCmd(d, 'insertComment', {
      historyCmd: 'gc.spread.contextMenu.insertComment',
    });
    // The core's comment editor commits through `Comment.text(value)`, which the Designer's
    // CommentChanged listener turns into the trial's `changeComment` entry.
    m.sheet.comments.get(3, 3).text('typed in the editor');
    expect(cmds(d)).toEqual([
      'gc.spread.contextMenu.insertComment',
      'changeComment',
    ]);
    expect(note(m.sheet)).toBe('typed in the editor');
    m.wb.undoManager().undo();
    expect(note(m.sheet)).toBe('');
  });
});

describe('TASK 157: hyperlink undo labels match the trial (k46/k55)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
    document.body.innerHTML = '';
  });

  it('the dialog OK records `Designer.setHyperlink` and the menu Remove records `Designer.removeHyperlink`', () => {
    const m = mountDesigner();
    d = m.d;
    m.sheet.setSelection(5, 5, 1, 1);
    d.runUndoable('applyHyperlink', {
      data: { address: 'https://example.com/target', text: 'Example Site' },
    });
    expect(m.sheet.getHyperlink(5, 5)?.url).toBe('https://example.com/target');
    expect(m.sheet.getText(5, 5)).toBe('Example Site');
    expect(cmds(d)).toEqual(['Designer.setHyperlink']);
    d.runUndoable('removeHyperlink', { row: 5, col: 5 });
    expect(m.sheet.getHyperlink(5, 5)).toBeFalsy();
    expect(m.sheet.getValue(5, 5)).toBe('Example Site'); // the trial keeps the display text
    expect(cmds(d)).toEqual([
      'Designer.setHyperlink',
      'Designer.removeHyperlink',
    ]);
    m.wb.undoManager().undo();
    expect(m.sheet.getHyperlink(5, 5)?.url).toBe('https://example.com/target'); // k55 B_undo
    expect(cmds(d)).toEqual(['Designer.setHyperlink']);
  });

  it('after Remove Hyperlink the computed style carries no link color (k55 B_afterRemove)', () => {
    const m = mountDesigner();
    d = m.d;
    m.sheet.setSelection(5, 5, 1, 1);
    d.runUndoable('applyHyperlink', {
      data: { address: 'https://example.com/target', text: 'Example Site' },
    });
    expect((m.sheet.getActualStyle(5, 5) as any).foreColor).toBeTruthy();
    d.runUndoable('removeHyperlink', { row: 5, col: 5 });
    expect((m.sheet.getActualStyle(5, 5) as any).foreColor ?? null).toBe(null);
  });
});
