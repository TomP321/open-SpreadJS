// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 159 (Formulas tab): F9 / Shift+F9 recalculate through the Designer chord.
 * The trial recalculates a manually-calculated workbook when F9 is pressed while the
 * GRID owns the keyboard — our grid keeps focus in the core's invisible contenteditable
 * "keyboard sink" (TASK 106), which must NOT be treated as a text editor
 * (probe `.probe/t159/w5-f9g.mjs` + `w5-f9h.mjs`: before the fix the chord returned
 * false because `isContentEditable` was true on the sink; the trial answered 207 where
 * ours stayed stale at 107).
 */
import { describe, expect, it, vi } from 'vitest';
import { designerKeyChord } from '../lib/app-helpers.ts';

function fakeEvent(key: string, target: any, shift = false): any {
  return {
    key,
    shiftKey: shift,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    target,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
}

/** The core grid's keyboard sink: contenteditable + aria-hidden, empty (interaction.ts TASK 106). */
function gridSink(): any {
  const el = document.createElement('div');
  el.setAttribute('contenteditable', 'true');
  el.setAttribute('aria-hidden', 'true');
  return el;
}

describe('TASK 159 F9 chord', () => {
  it('F9 on the grid keyboard sink calculates the workbook', () => {
    const designer: any = {
      calculate: vi.fn(),
      invalidate: vi.fn(),
      openFind: vi.fn(),
      executeCommand: vi.fn(),
      getCommandState: () => ({ checked: false }),
    };
    const event = fakeEvent('F9', gridSink());
    expect(designerKeyChord(designer, event)).toBe(true);
    expect(designer.calculate).toHaveBeenCalledWith(true);
    expect(event.defaultPrevented).toBe(true);
  });
  it('Shift+F9 calculates the active sheet only', () => {
    const designer: any = { calculate: vi.fn(), invalidate: vi.fn() };
    expect(designerKeyChord(designer, fakeEvent('F9', gridSink(), true))).toBe(
      true,
    );
    expect(designer.calculate).toHaveBeenCalledWith(false);
  });
  it('real editors (inline cell editor, formula bar) keep the keystroke', () => {
    const designer: any = { calculate: vi.fn(), invalidate: vi.fn() };
    const input = document.createElement('input');
    document.body.append(input);
    expect(designerKeyChord(designer, fakeEvent('F9', input))).toBe(false);
    const ta = document.createElement('textarea');
    expect(designerKeyChord(designer, fakeEvent('F9', ta))).toBe(false);
    // a genuine contenteditable editor (no aria-hidden keyboard-sink marker) is excluded too
    const ce = document.createElement('div');
    ce.setAttribute('contenteditable', 'true');
    expect(designerKeyChord(designer, fakeEvent('F9', ce))).toBe(false);
    expect(designer.calculate).not.toHaveBeenCalled();
  });
});
