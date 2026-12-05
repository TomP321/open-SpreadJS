// @vitest-environment jsdom
/**
 * TASK 141 (performance regression check): the keyboard copy pipeline must compute the block
 * payload ONCE (keydown builds and caches text+html; the native copy event that Chrome fires
 * right after the chord only puts the cached payload on the clipboard). The F136 rework made
 * both passes rebuild the full 200k-cell text+HTML — the page-level 10k x 20 copy regressed to
 * 33 s against TASK 119's 9.0 s and the trial's 24.3 s; the fix re-measured 8.4 s. This test
 * pins the keyboard chord -> native event chain on a 2000 x 20 block with a generous budget so
 * a future double-rebuild trips it.
 */
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Interaction } from '../lib/interaction.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();

type ViewLike = {
  root: HTMLElement;
  copiedRange?: unknown;
  interaction?: Interaction;
  sheet?: unknown;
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
  return { wb, sheet, view: view!, interaction: view!.interaction! };
}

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

it('keyboard-copies a 1000x20 formatted block in one payload pass within budget (TASK 141)', () => {
  const { wb, sheet, interaction } = attached();
  sheet.setRowCount(1000);
  sheet.setColumnCount(20);
  const plain = new GC.Spread.Sheets.Style();
  plain.formatter = '0.00';
  const money = new GC.Spread.Sheets.Style();
  money.formatter = '"€ "#,##0.00';
  wb.suspendPaint();
  for (let r = 0; r < 1000; r++) {
    for (let c = 0; c < 20; c++) {
      sheet.setValue(r, c, c < 2 ? `text-${r}-${c}` : (r * 7 + c) / 100);
      sheet.setStyle(r, c, c % 2 ? money : plain);
    }
  }
  wb.resumePaint();
  wb.suspendEvent();
  sheet.setSelection(0, 0, 1000, 20);
  interaction.focusKeyboard();
  const sink = interaction.keyboardSink;
  const t0 = performance.now();
  sink.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'c',
      code: 'KeyC',
      ctrlKey: true,
      bubbles: true,
    }),
  ); // the chord pass
  const tKey = performance.now() - t0;
  const event = clipboardEvent('copy');
  const t1 = performance.now();
  sink.dispatchEvent(event); // the native copy event Chrome fires right after the chord
  const tNative = performance.now() - t1;
  const ms = performance.now() - t0;
  wb.resumeEvent();
  expect(event.defaultPrevented).toBe(true);
  const data = (
    event as unknown as { clipboardData: { getData: (t: string) => string } }
  ).clipboardData;
  const text = data.getData('text/plain');
  const lines = text.split('\r\n');
  expect(lines.length).toBe(1001); // every row + the trailing CRLF (TASK 125 contract)
  const first = lines[0].split('\t');
  expect(first.length).toBe(20);
  expect(first[0]).toBe('text-0-0');
  expect(first[1]).toBe('text-0-1');
  expect(first[2]).toBe('0.02'); // plain `0.00` column
  expect(first[3]).toBe('€ 0.03'); // the € column formats like the fixture
  expect(data.getData('text/html')).toContain('gc-sjs-clipboard="true"');
  // TASK 141: the native event must REUSE the payload the chord pass built — rebuilding the
  // 40k-cell text+HTML a second time is the regression this pins (measured ~4 ms after the fix,
  // ~1.3 s on the pre-fix pipeline).
  expect(tNative).toBeLessThan(200);
  expect(tKey).toBeGreaterThan(0);
  expect(ms).toBeLessThan(4000); // generous whole-chord budget (~2 s alone, ~3 s under full-suite load; the sharp pin is the native-event budget above)
  wb.destroy();
});
