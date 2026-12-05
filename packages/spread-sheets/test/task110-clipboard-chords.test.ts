// @vitest-environment jsdom
/* TASK 110 (MacBook workflows, part 5): clipboard chords act as COMMANDS like the trial — a platform-mapped
 * Ctrl/Cmd+C, +X, +V keydown copies/cuts/pastes through the internal clipboard even when the browser never
 * dispatches a native ClipboardEvent (the official trial's behaviour on a Linux host with Cmd chords).
 * Trial reference: t110-kb3mac-official (Cmd+C at B2, Cmd+V at D8 -> value 120 pasted, Cmd+Z undoes). */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Worksheet } from '../lib/worksheet.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

const realPlatform = Object.getOwnPropertyDescriptor(
  Navigator.prototype,
  'platform',
);
function setPlatform(value: string): void {
  Object.defineProperty(navigator, 'platform', {
    configurable: true,
    get: () => value,
  });
}
afterEach(() => {
  delete (navigator as unknown as Record<string, unknown>).platform;
  if (realPlatform)
    Object.defineProperty(Navigator.prototype, 'platform', realPlatform);
});

function host(): { sheet: Worksheet; root: HTMLElement } {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  sheet.setValue(1, 1, 120);
  sheet.setValue(2, 1, 90);
  const view = workbook._renderer()!;
  return { sheet, root: view.root };
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
function press(root: HTMLElement, init: KeyboardEventInit): void {
  root.dispatchEvent(
    new KeyboardEvent(
      'keydown',
      Object.assign({ bubbles: true, cancelable: true }, init),
    ),
  );
}

describe('TASK 110: clipboard chords act as commands', () => {
  it('macOS: Cmd+C then Cmd+V moves the copied value; Cmd+Z undoes the paste', async () => {
    setPlatform('MacIntel');
    const { sheet, root } = host();
    sheet.setActiveCell(1, 1);
    sheet.setSelection(1, 1, 1, 1);
    press(root, { key: 'c', code: 'KeyC', keyCode: 67, metaKey: true });
    sheet.setActiveCell(7, 3);
    sheet.setSelection(7, 3, 1, 1);
    press(root, { key: 'v', code: 'KeyV', keyCode: 86, metaKey: true });
    await tick(); // no native paste event in jsdom: the internal clipboard is used after one tick
    expect(sheet.getValue(7, 3)).toBe(120);
    press(root, { key: 'z', code: 'KeyZ', keyCode: 90, metaKey: true });
    expect(sheet.getValue(7, 3)).toBe(null);
    expect(sheet.getValue(1, 1)).toBe(120);
  });

  it('Windows: Ctrl+X arms the cut (value stays until paste), Ctrl+V moves it', async () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(1, 1);
    sheet.setSelection(1, 1, 1, 1);
    press(root, { key: 'x', code: 'KeyX', keyCode: 88, ctrlKey: true });
    expect(sheet.getValue(1, 1)).toBe(120); // cut is pending until the paste, like the trial
    sheet.setActiveCell(7, 3);
    sheet.setSelection(7, 3, 1, 1);
    press(root, { key: 'v', code: 'KeyV', keyCode: 86, ctrlKey: true });
    await tick();
    expect(sheet.getValue(7, 3)).toBe(120);
    expect(sheet.getValue(1, 1)).toBe(null);
    press(root, {
      key: 'c',
      code: 'KeyC',
      keyCode: 67,
      ctrlKey: true,
      metaKey: true,
    }); // foreign combo: ignored
    press(root, { key: 'v', code: 'KeyV', keyCode: 86, metaKey: true }); // Cmd alone on Windows: ignored
    await tick();
    expect(sheet.getValue(1, 1)).toBe(null);
  });

  it('a cut-paste does not tile; a copy-paste into a 1x4 selection tiles like the trial (TASK 106 rule preserved)', async () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(1, 1);
    sheet.setSelection(1, 1, 1, 1);
    press(root, { key: 'c', code: 'KeyC', keyCode: 67, ctrlKey: true });
    sheet.setActiveCell(4, 0);
    sheet.setSelection(4, 0, 1, 4);
    press(root, { key: 'v', code: 'KeyV', keyCode: 86, ctrlKey: true });
    await tick();
    expect([
      sheet.getValue(4, 0),
      sheet.getValue(4, 1),
      sheet.getValue(4, 2),
      sheet.getValue(4, 3),
    ]).toEqual([120, 120, 120, 120]);
  });
});

describe('supervisor fix at the TASK 110 merge: native clipboard events still fire (Windows/macOS real browsers)', () => {
  it('Ctrl+C does not preventDefault, so the native copy event can fill the OS clipboard', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(1, 1);
    sheet.setSelection(1, 1, 1, 1);
    const down = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: 'c',
      code: 'KeyC',
      keyCode: 67,
      ctrlKey: true,
    });
    root.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(false);
  });
  it('a native paste event right after Ctrl+V wins over the internal clipboard (e.g. a copy from Excel)', async () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(1, 1);
    sheet.setSelection(1, 1, 1, 1);
    press(root, { key: 'c', code: 'KeyC', keyCode: 67, ctrlKey: true });
    sheet.setActiveCell(7, 3);
    sheet.setSelection(7, 3, 1, 1);
    press(root, { key: 'v', code: 'KeyV', keyCode: 86, ctrlKey: true });
    const paste = new Event('paste', {
      bubbles: true,
      cancelable: true,
    }) as ClipboardEvent;
    Object.defineProperty(paste, 'clipboardData', {
      value: {
        getData: (type: string) => (type === 'text/plain' ? 'from excel' : ''),
      },
    });
    root.dispatchEvent(paste);
    await tick();
    expect(sheet.getValue(7, 3)).toBe('from excel');
  });
});
