// @vitest-environment jsdom
/**
 * TASK 106 (clipboard): keyboard Ctrl/Cmd+C / X / V must work in the browser. Chrome only
 * dispatches native copy/cut/paste ClipboardEvents when the focused element is editable — the
 * official trial keeps an unstyled contenteditable DIV focused (measured in designer-compare,
 * document.activeElement is a CE div). Our fix mirrors that: a 1px invisible contenteditable
 * "keyboard sink" inside the viewport root receives focus, and the root's copy/cut/paste
 * listeners pick up the events that bubble from it.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Interaction } from '../lib/interaction.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();

type ViewLike = {
  root: HTMLElement;
  copiedRange?: unknown;
  editor: HTMLTextAreaElement;
  interaction?: unknown;
  sheet?: {
    setSelection(
      row: number,
      col: number,
      rowCount: number,
      colCount: number,
    ): void;
  };
};
function attached() {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 640 },
    clientHeight: { configurable: true, value: 480 },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sheet = wb.getActiveSheet();
  const view = sheet._view() as unknown as ViewLike | undefined;
  return {
    wb,
    sheet,
    view: view!,
    interaction: view!.interaction as Interaction,
  };
}

/** jsdom has no ClipboardEvent with data; build an Event carrying a fake `clipboardData`. */
function clipboardEvent(type: string, data: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(data));
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      setData: (t: string, v: string) => void store.set(t, v),
      getData: (t: string) => store.get(t) ?? '',
    },
  });
  return event;
}

describe('TASK 106 keyboard clipboard', () => {
  it('keeps a contenteditable keyboard sink inside the root and focuses it', () => {
    const { view, interaction } = attached();
    const sink = interaction.keyboardSink;
    expect(sink.getAttribute('contenteditable')).toBe('true');
    expect(sink.parentElement).toBe(view.root);
    interaction.focusKeyboard();
    expect(document.activeElement).toBe(sink);
    // the sink must not swallow sheet keystrokes: keydown bubbles to the root command handler
    // (F2 = startEdit proves the key path end-to-end through the sink)
    view.sheet!.setSelection(1, 1, 1, 1);
    sink.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'F2', keyCode: 113, bubbles: true }),
    );
    expect(
      (view as unknown as { editor: { style: { display: string } } }).editor
        .style.display,
    ).toBe('block');
  });

  it('blocks DOM edits into the sink (beforeinput is cancelled)', () => {
    const { interaction } = attached();
    const event = new Event('beforeinput', {
      bubbles: true,
      cancelable: true,
      inputType: 'insertText',
    } as never);
    interaction.keyboardSink.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('copy from the sink fills the system clipboard data and starts the marquee', () => {
    const { sheet, view, interaction } = attached();
    sheet.setValue(0, 0, 'a');
    sheet.setValue(0, 1, 'b');
    sheet.setValue(1, 0, 'c');
    sheet.setSelection(0, 0, 2, 2);
    const event = clipboardEvent('copy');
    interaction.keyboardSink.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true); // we setData + preventDefault like the trial
    expect(JSON.parse(JSON.stringify(view.copiedRange))).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 2,
      colCount: 2,
    });
    const data = (
      event as unknown as { clipboardData: { getData: (t: string) => string } }
    ).clipboardData;
    // TASK 125: the trial (like Excel) terminates the plain-text flavour with a CRLF after the
    // LAST row too — measured on the official, single cell "120\r\n", block "a\tb\r\nc\t\r\n",
    // empty cell "\r\n" (`.probe/t125-p13.log`, identical in Chromium and Firefox).
    expect(data.getData('text/plain')).toBe('a\tb\r\nc\t\r\n');
  });

  it('cut + paste from the sink moves the cells; copy + paste leaves the source', () => {
    const { sheet, interaction } = attached();
    sheet.setValue(0, 0, 5);
    sheet.setSelection(0, 0, 1, 1);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('copy'));
    sheet.setSelection(2, 2, 1, 1);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': '5' }),
    );
    expect(sheet.getValue(0, 0)).toBe(5); // copy: source survives
    expect(sheet.getValue(2, 2)).toBe(5);
    sheet.setSelection(0, 0, 1, 1);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('cut'));
    sheet.setSelection(4, 0, 1, 1);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': '5' }),
    );
    expect(sheet.getValue(0, 0)).toBeNull(); // cut: source cleared…
    expect(sheet.getValue(4, 0)).toBe(5); // …and the destination has the value
  });

  it('a copy pasted into a whole-multiple block is tiled over it and the selection stays (trial)', () => {
    const { sheet, interaction } = attached();
    sheet.setValue(0, 0, 'a');
    sheet.setValue(0, 1, 'b');
    sheet.setSelection(0, 0, 1, 2);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('copy'));
    sheet.setSelection(2, 3, 3, 4); // 3x4 target, multiple of the 1x2 block
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': 'a\tb' }),
    );
    for (let r = 2; r < 5; r++)
      for (let c = 3; c < 7; c++)
        expect(sheet.getValue(r, c), `r${r}c${c}`).toBe(
          c % 2 === 1 ? 'a' : 'b',
        );
    expect(sheet.getSelections().at(-1)).toMatchObject({
      row: 2,
      col: 3,
      rowCount: 3,
      colCount: 4,
    }); // selection NOT collapsed
    expect(sheet.getValue(0, 0)).toBe('a'); // copy: the source survives
  });

  it('a cut, a non-multiple selection and a foreign paste are never tiled (trial)', () => {
    const { sheet, interaction } = attached();
    sheet.setValue(0, 0, 'x');
    sheet.setSelection(0, 0, 1, 1);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('cut'));
    sheet.setSelection(2, 0, 3, 3); // 3x3 target for a 1x1 cut block: multiple, but it is a CUT
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': 'x' }),
    );
    expect(sheet.getValue(2, 0)).toBe('x');
    expect([
      sheet.getValue(2, 1),
      sheet.getValue(3, 0),
      sheet.getValue(4, 2),
    ]).toEqual([null, null, null]);
    expect(sheet.getSelections().at(-1)).toMatchObject({
      row: 2,
      col: 0,
      rowCount: 1,
      colCount: 1,
    });

    // non-multiple block selection (3 rows for a 2-row copy) -> single paste, selects the pasted block
    sheet.setValue(6, 0, 'p');
    sheet.setValue(7, 0, 'q');
    sheet.setSelection(6, 0, 2, 1);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('copy'));
    sheet.setSelection(10, 0, 3, 1);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': 'p\r\nq' }),
    );
    expect([
      sheet.getValue(10, 0),
      sheet.getValue(11, 0),
      sheet.getValue(12, 0),
    ]).toEqual(['p', 'q', null]);
    expect(sheet.getSelections().at(-1)).toMatchObject({
      row: 10,
      col: 0,
      rowCount: 2,
      colCount: 1,
    });

    // foreign (OS) clipboard text into a bigger selection -> only the active cell, trial behaviour
    sheet.setSelection(15, 0, 3, 1);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': 'foreign' }),
    );
    expect(sheet.getValue(15, 0)).toBe('foreign');
    expect(sheet.getValue(16, 0)).toBeNull();
  });

  it('a tiled copy also rebases relative formulas per tile (trial)', () => {
    const { sheet, interaction } = attached();
    sheet.setFormula(0, 0, 'SUM(B1:B2)');
    sheet.setFormula(1, 0, 'SUM(C1:C2)');
    sheet.setValue(0, 1, 1);
    sheet.setValue(1, 1, 2);
    sheet.setValue(0, 2, 4);
    sheet.setValue(1, 2, 8);
    // data for the two tiles: A5=SUM(B5:B6)=10, A6=SUM(C5:C6)=5, A7=SUM(B7:B8)=1, A8=SUM(C7:C8)=2
    sheet.setValue(4, 1, 10);
    sheet.setValue(5, 2, 5);
    sheet.setValue(7, 1, 1);
    sheet.setValue(6, 2, 2);
    sheet.setSelection(0, 0, 2, 1);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('copy'));
    sheet.setSelection(4, 0, 4, 1); // 4x1 target for a 2x1 block -> two tiles
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': '3\r\n12' }),
    );
    expect([
      sheet.getFormula(4, 0),
      sheet.getFormula(5, 0),
      sheet.getFormula(6, 0),
      sheet.getFormula(7, 0),
    ]).toEqual(['SUM(B5:B6)', 'SUM(C5:C6)', 'SUM(B7:B8)', 'SUM(C7:C8)']);
    expect([
      sheet.getValue(4, 0),
      sheet.getValue(5, 0),
      sheet.getValue(6, 0),
      sheet.getValue(7, 0),
    ]).toEqual([10, 5, 1, 2]);
  });

  it('the context-menu Paste Options tile the same way (trial)', () => {
    const { sheet, interaction } = attached();
    sheet.setValue(0, 0, 'v1');
    sheet.setValue(0, 1, 'v2');
    const bold = new GC.Spread.Sheets.Style();
    bold.fontWeight = 'bold';
    sheet.setStyle(0, 1, bold);
    sheet.setSelection(0, 0, 1, 2);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('copy'));
    sheet.setSelection(3, 0, 2, 4); // 2x4 target for a 1x2 block
    interaction.pasteSpecial('pasteValuesFormatting');
    for (let r = 3; r < 5; r++)
      for (let c = 0; c < 4; c++) {
        expect(sheet.getValue(r, c), `value r${r}c${c}`).toBe(
          c % 2 === 0 ? 'v1' : 'v2',
        );
        expect(sheet.getStyle(r, c)?.fontWeight, `bold r${r}c${c}`).toBe(
          c % 2 === 1 ? 'bold' : undefined,
        );
      }
    expect(sheet.getSelections().at(-1)).toMatchObject({
      row: 3,
      col: 0,
      rowCount: 2,
      colCount: 4,
    });
  });

  it('Escape clears the marquee (and a foreign paste still works after it)', () => {
    const { sheet, view, interaction } = attached();
    sheet.setValue(0, 0, 'x');
    sheet.setSelection(0, 0, 1, 1);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('copy'));
    expect(view.copiedRange).toBeDefined();
    interaction.keyboardSink.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(view.copiedRange).toBeUndefined();
    // the trial pastes the OS clipboard contents even after Escape — ours reads event.clipboardData
    sheet.setSelection(1, 0, 1, 1);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': 'from-os' }),
    );
    expect(sheet.getValue(1, 0)).toBe('from-os');
  });
});
