// @vitest-environment jsdom
/* TASK 110 (MacBook workflows, part 5): inline sheet-tab rename (double-click or the tab menu's
 * Rename item — both open the same `input.gc-sheetTabEditor` over the tab).
 * Trial-measured (.probe/t110 official-tabs*.js sessions):
 *  - an invalid name (contains / : [ ] * ? \\) CLOSES the editor, keeps the old name and raises a
 *    message box ('The sheet name can not be blank or contains these characters…');
 *  - a duplicate name closes the editor with 'That name is already taken. Try a different one.';
 *  - a 35-character name applies (the trial enforces only blank/illegal-chars/uniqueness, NOT the
 *    Excel 31-char limit);
 *  - Escape cancels without a message.
 * The Designer renders the alerts through the renderer-level `tabRenameError` hook; the bare core
 * just closes the editor — the hook is asserted here. */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

function host() {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 800 },
    clientHeight: { configurable: true, value: 500 },
  });
  const workbook = new Workbook(element);
  workbook.addSheet(1);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 800 },
    clientHeight: { configurable: true, value: 500 },
  });
  view.layout();
  view.computeSlots();
  view.paint();
  const rect = view.tabs.getBoundingClientRect.bind(view.tabs);
  view.tabs.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 472,
      left: 0,
      top: 472,
      right: 700,
      bottom: 500,
      width: 700,
      height: 28,
    }) as DOMRect;
  const errors: string[] = [];
  (view as { tabRenameError?: (error: Error) => void }).tabRenameError = (
    error,
  ) => errors.push(error.message);
  const dblclickTab = (index: number) => {
    const hit = view.tabHits.find((h: { index: number }) => h.index === index)!;
    const x = hit.x + hit.width / 2,
      y = 486;
    const init = (buttons: number) => ({
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      buttons,
      pointerId: 1,
    });
    view.tabs.dispatchEvent(
      new PointerEvent('pointerdown', init(1) as PointerEventInit),
    );
    view.tabs.dispatchEvent(
      new PointerEvent('pointerup', init(0) as PointerEventInit),
    );
    view.tabs.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        detail: 1,
      }),
    );
    view.tabs.dispatchEvent(
      new MouseEvent('dblclick', {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        detail: 2,
      }),
    );
  };
  const editor = () =>
    document.querySelector(
      'input.gc-sheetTabEditor',
    ) as HTMLInputElement | null;
  const commit = (value: string) => {
    const input = editor();
    if (!input) return false;
    input.value = value;
    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        keyCode: 13,
        bubbles: true,
        cancelable: true,
      }),
    );
    return true;
  };
  void rect;
  return { workbook, view, dblclickTab, editor, commit, errors };
}

// jsdom lacks PointerEvent in some runners — provide the shape our handlers read.
if (
  typeof (globalThis as Record<string, unknown>).PointerEvent === 'undefined'
) {
  class PointerEventShim extends Event {
    pointerId = 1;
    button = 0;
    buttons = 0;
    clientX = 0;
    clientY = 0;
    detail = 0;
    constructor(
      type: string,
      init: {
        clientX?: number;
        clientY?: number;
        buttons?: number;
        detail?: number;
      } = {},
    ) {
      super(type, { bubbles: true, cancelable: true });
      this.clientX = init.clientX ?? 0;
      this.clientY = init.clientY ?? 0;
      this.buttons = init.buttons ?? 0;
      this.detail = init.detail ?? 0;
    }
  }
  (globalThis as Record<string, unknown>).PointerEvent = PointerEventShim;
}

describe('TASK 110: inline sheet-tab rename', () => {
  it('double-click opens the inline editor over the tab and a valid commit renames', () => {
    const { workbook, dblclickTab, editor, commit } = host();
    dblclickTab(1);
    expect(editor()).not.toBeNull();
    expect(commit('Revenue')).toBe(true);
    expect(editor()).toBeNull();
    expect(workbook.getSheet(1).name()).toBe('Revenue');
  });

  it('an invalid commit closes the editor, keeps the name and raises tabRenameError', () => {
    const { workbook, dblclickTab, editor, commit, errors } = host();
    dblclickTab(0);
    expect(commit('bad/name')).toBe(true);
    expect(editor()).toBeNull(); // the trial closes the editor — it does not keep the bad text
    expect(workbook.getSheet(0).name()).toBe('Sheet1');
    expect(errors).toEqual(['Invalid worksheet name']);
  });

  it('a duplicate name closes the editor and raises the "already exists" error', () => {
    const { workbook, dblclickTab, editor, commit, errors } = host();
    dblclickTab(1);
    expect(commit('Sheet1')).toBe(true);
    expect(editor()).toBeNull();
    expect(workbook.getSheet(1).name()).toBe('Sheet2');
    expect(errors).toEqual(['Worksheet name already exists']);
  });

  it('a 35-character name applies (trial: no 31-char limit on inline rename)', () => {
    const { workbook, dblclickTab, commit } = host();
    const long = 'a'.repeat(35);
    dblclickTab(0);
    commit(long);
    expect(workbook.getSheet(0).name()).toBe(long);
  });

  it('Escape cancels the rename silently', () => {
    const { workbook, dblclickTab, editor, errors } = host();
    dblclickTab(0);
    const input = editor()!;
    input.value = 'whatever';
    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        keyCode: 27,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(editor()).toBeNull();
    expect(workbook.getSheet(0).name()).toBe('Sheet1');
    expect(errors).toEqual([]);
  });

  it('tabEditable=false suppresses the editor', () => {
    const { workbook, dblclickTab, editor } = host();
    workbook.options.tabEditable = false;
    dblclickTab(0);
    expect(editor()).toBeNull();
  });
});
