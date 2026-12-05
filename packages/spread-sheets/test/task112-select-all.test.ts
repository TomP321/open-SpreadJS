// @vitest-environment jsdom
/**
 * TASK 112 (Windows Ctrl+A): the trial steps Ctrl+A through used-range -> whole-sheet ->
 * used-range and keeps the active cell; the old one-shot jumped to the whole sheet and
 * reset the active cell to A1. Paired UI gate: `apps/designer-compare/test/task112-shortcuts.spec.ts`.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook } = GC.Spread.Sheets;

// jsdom ships no 2D canvas backend; Workbook only builds its renderer (and interaction)
// when this exists — same shim the t80 rendering-draw tests use.
(globalThis as Record<string, unknown>).CanvasRenderingContext2D ??= class {};
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value(this: HTMLCanvasElement) {
    return new Proxy(
      {},
      { get: () => () => undefined, set: () => true },
    ) as unknown as CanvasRenderingContext2D;
  },
  configurable: true,
});

function attached(): {
  wb: InstanceType<typeof Workbook>;
  s: InstanceType<typeof GC.Spread.Sheets.Worksheet>;
} {
  const host = document.createElement('div');
  const wb = new Workbook(host);
  const view = wb.getActiveSheet()._view()!;
  expect(view, 'renderer exists').toBeTruthy();
  return { wb, s: wb.getActiveSheet() };
}

describe('TASK 112 Ctrl+A', () => {
  it('an empty active cell away from the data selects the whole sheet first and keeps the active cell', () => {
    // Supervisor re-measurement at the TASK 112 merge (official page, real Ctrl+A keypress): data in A1:B2, active D4 ->
    // [-1,-1,200,20] with the active cell still D4. The earlier "used range first" expectation was a measurement error
    // (the probe used commandManager().execute('selectAll'), which the official does not register).
    const { wb, s } = attached();
    s.setArray(0, 0, [
      ['a', 'b'],
      ['c', 'd'],
    ]);
    s.setActiveCell(3, 3);
    const cm = wb.commandManager();
    expect(cm.execute({ cmd: 'selectAll' }), 'first Ctrl+A runs').toBeTruthy();
    expect(s.getSelections()[0]).toMatchObject({ row: -1, col: -1 });
    expect(
      [s.getActiveRowIndex(), s.getActiveColumnIndex()],
      'active cell kept',
    ).toEqual([3, 3]);
  });
  it('an empty sheet goes to the whole sheet at once', () => {
    const { wb, s } = attached();
    wb.commandManager().execute({ cmd: 'selectAll' });
    expect(s.getSelections()[0]).toMatchObject({ row: -1, col: -1 });
  });
});
