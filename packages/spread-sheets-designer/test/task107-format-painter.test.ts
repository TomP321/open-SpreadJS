/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 107 item 1 (measured on the trial's Clipboard group, probes `.probe/t107`):
 *  - one click on the Format Painter check box arms it (`aria-checked=true`);
 *  - a second click while armed switches it OFF and the next target cell is not painted;
 *  - a double click keeps it checked and LOCKS it: the trial painted three consecutive
 *    targets and the button stayed checked;
 *  - the unlocked painter paints exactly one target and then disarms itself.
 */
import { describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyBuiltin } from '../lib/commands/actions.ts';
import {
  armFormatPainter,
  consumeFormatPainter,
  formatPainterRepeats,
} from '../lib/commands/format-painter.ts';

function makeDesigner(): { d: any; sheet: any } {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [['src', 'a', 'b', 'c', 'd']]);
  const source = sheet.getRange(0, 0);
  source.font('bold 14.6667px Calibri');
  source.backColor('#ffff00');
  sheet.setSelection(0, 0, 1, 1);
  const d: any = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    _formatPainterStyle: null,
  };
  return { d, sheet };
}

describe('Format Painter arming rules', () => {
  it('one click arms the painter with the source cell style', () => {
    const { d } = makeDesigner();
    applyBuiltin(d as never, 'formatPainter', {});
    expect(d._formatPainterStyle).toBeTruthy();
    expect(d._formatPainterStyle.font).toBe('bold 14.6667px Calibri');
    expect(d._formatPainterStyle.backColor).toBe('#ffff00');
    expect(formatPainterRepeats(d)).toBe(false);
  });

  it('a second click while armed switches the painter off', () => {
    vi.useFakeTimers();
    try {
      const { d } = makeDesigner();
      applyBuiltin(d as never, 'formatPainter', {});
      vi.advanceTimersByTime(900);
      applyBuiltin(d as never, 'formatPainter', {});
      expect(d._formatPainterStyle).toBeNull();
      expect(formatPainterRepeats(d)).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('two clicks in quick succession lock the painter for repeated painting', () => {
    const { d } = makeDesigner();
    applyBuiltin(d as never, 'formatPainter', {});
    applyBuiltin(d as never, 'formatPainter', {});
    expect(d._formatPainterStyle).toBeTruthy();
    expect(formatPainterRepeats(d)).toBe(true);
    consumeFormatPainter(d);
    expect(d._formatPainterStyle).toBeTruthy();
  });

  it('the unlocked painter consumes itself after one paint', () => {
    const { d, sheet } = makeDesigner();
    armFormatPainter(d, () => sheet.getActualStyle(0, 0));
    consumeFormatPainter(d);
    expect(d._formatPainterStyle).toBeNull();
    expect(sheet.getRange(0, 1).font()).not.toContain('bold');
  });
});
