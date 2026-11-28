/* TASK 111 #1: Format Cells dialog entry points.
 * (a) The Cmd+1 chord (macOS) opens the Format Cells dialog through the Designer
 *     shell's global chord handler; on a Mac the Ctrl variant must not fire, and
 *     on Windows/Linux Ctrl+1 must (same platform rule as the TASK 107 chords,
 *     probed on the trial at .probe/t111 — the trial itself is silent for the
 *     chord, our support is the documented macOS Format Cells shortcut).
 * (b) The Number tab's "Negative numbers" list writes the trial's formatters
 *     (probed live on the trial: option 1 -> `0.00;[Red]0.00`, option 2 ->
 *     `0.00_);(0.00)`, option 3 -> `0.00_);[Red](0.00)`; Currency wraps the
 *     symbol in both sections) and round-trips back to the same option. */
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commandModifier, designerKeyChord } from '../src/app-helpers.js';
import { numberFormatterFor, numberOptionsForFormat, type NumberOptions } from '../src/dialogs/number-format.js';

interface ChordRecorder {
  calls: string[];
  designer: Parameters<typeof designerKeyChord>[0];
}

function makeDesigner(): ChordRecorder {
  const calls: string[] = [];
  const anyDesigner = {
    openFind: (mode: string) => calls.push(`openFind:${mode}`),
    showFormatCells: (tab?: string) => calls.push(`showFormatCells:${tab ?? ''}`),
    executeCommand: (name: string) => calls.push(`executeCommand:${name}`),
    getCommandState: () => ({ checked: false }),
    invalidate: () => calls.push('invalidate'),
    calculate: (all: boolean) => calls.push(`calculate:${all}`),
  };
  return { calls, designer: anyDesigner as unknown as Parameters<typeof designerKeyChord>[0] };
}

function keyEvent(key: string, mods: { meta?: boolean; ctrl?: boolean; shift?: boolean } = {}): KeyboardEvent {
  return new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, metaKey: !!mods.meta, ctrlKey: !!mods.ctrl, shiftKey: !!mods.shift });
}

function setPlatform(platform: string, userAgent: string): void {
  Object.defineProperty(globalThis.navigator, 'platform', { get: () => platform, configurable: true });
  Object.defineProperty(globalThis.navigator, 'userAgent', { get: () => userAgent, configurable: true });
  vi.stubGlobal('navigator', globalThis.navigator);
}

const ORIGINAL_PLATFORM = Object.getOwnPropertyDescriptor(globalThis.navigator, 'platform');
const ORIGINAL_UA = Object.getOwnPropertyDescriptor(globalThis.navigator, 'userAgent');

beforeEach(() => setPlatform('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'));
afterEach(() => {
  if (ORIGINAL_PLATFORM?.get) Object.defineProperty(globalThis.navigator, 'platform', ORIGINAL_PLATFORM);
  if (ORIGINAL_UA?.get) Object.defineProperty(globalThis.navigator, 'userAgent', ORIGINAL_UA);
  vi.unstubAllGlobals();
});

describe('Cmd+1 / Ctrl+1 opens Format Cells', () => {
  it('fires on Cmd+1 on a Mac', () => {
    const { calls, designer } = makeDesigner();
    const event = keyEvent('1', { meta: true });
    expect(designerKeyChord(designer, event)).toBe(true);
    expect(calls).toEqual(['showFormatCells:']);
    expect(event.defaultPrevented).toBe(true);
  });

  it('ignores Ctrl+1 on a Mac AND on Windows (TASK 112 trial measurement, re-confirmed TASK 120)', () => {
    const mac = makeDesigner();
    expect(designerKeyChord(mac.designer, keyEvent('1', { ctrl: true }))).toBe(false);
    expect(mac.calls).toEqual([]);
    // TASK 112 measured the fresh trial with `?platform=win` (paired spec task112-shortcuts.spec,
    // re-run by the TASK 120 sweep): the Windows Designer does NOT bind Ctrl+1 — the chord is
    // Mac-only like Ctrl+H. Cmd+1 on a Mac still opens Format Cells (TASK 111 measurement, above).
    setPlatform('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
    expect(commandModifier({ ctrlKey: true })).toBe(true);
    const win = makeDesigner();
    expect(designerKeyChord(win.designer, keyEvent('1', { ctrl: true }))).toBe(false);
    expect(win.calls).toEqual([]);
  });

  it('does not steal the chord from the Find/Replace dialogs and still handles F/H', () => {    const { calls, designer } = makeDesigner();
    const host = document.createElement('div');
    host.className = 'gc-designer-dialog';
    const input = document.createElement('input');
    host.append(input);
    document.body.append(host);
    const event = new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true, metaKey: true });
    input.dispatchEvent(event);
    expect(designerKeyChord(designer, event)).toBe(false);
    expect(calls).toEqual([]);
    expect(designerKeyChord(designer, keyEvent('f', { meta: true }))).toBe(true);
    expect(designerKeyChord(designer, keyEvent('h', { meta: true }))).toBe(true);
    expect(calls).toEqual(['openFind:find', 'openFind:replace']);
    host.remove();
  });
});

describe('Number tab negative options write the trial formatters', () => {
  const base: NumberOptions = { decimals: 2, separator: false, symbol: 1 };
  const cases: [number, string][] = [
    [0, '0.00'],
    [1, '0.00;[Red]0.00'],
    [2, '0.00_);(0.00)'],
    [3, '0.00_);[Red](0.00)'],
  ];

  it('Number category: one formatter per negative option, exactly as the trial writes', () => {
    for (const [negative, expected] of cases) {
      expect(numberFormatterFor('Number', { ...base, negative }), `negative=${negative}`).toBe(expected);
    }
  });

  it('Currency category: the symbol repeats in every section, like the trial', () => {
    expect(numberFormatterFor('Currency', { ...base, negative: 1 })).toBe('[$$-409]#,##0.00;[Red][$$-409]#,##0.00');
    expect(numberFormatterFor('Currency', { ...base, negative: 2 })).toBe('[$$-409]#,##0.00_);([$$-409]#,##0.00)');
    expect(numberFormatterFor('Currency', { ...base, negative: 3 })).toBe('[$$-409]#,##0.00_);[Red]([$$-409]#,##0.00)');
  });

  it('reopening the dialog on such a cell selects the same negative option', () => {
    for (const [negative, code] of cases) {
      const written = numberFormatterFor('Number', { ...base, negative });
      expect(numberOptionsForFormat(written ?? code).negative, code).toBe(negative);
    }
  });
});
