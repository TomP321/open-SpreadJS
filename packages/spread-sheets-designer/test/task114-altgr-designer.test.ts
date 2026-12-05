/* TASK 114 #1 (Italian users on Windows): AltGr arrives as ctrlKey+altKey. The Designer
 * shell's global chord handler must treat it as TEXT input, never as a Ctrl chord
 * (Ctrl+F find, Ctrl+H replace, Ctrl+1 Format Cells, Ctrl+B/I/U) — those chords are
 * already guarded with `!event.altKey`; this pins that guard, and pins that a plain
 * Ctrl chord on the same physical key still fires on a Windows page. */
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { designerKeyChord } from '../lib/app-helpers.ts';

interface ChordRecorder {
  calls: string[];
  designer: Parameters<typeof designerKeyChord>[0];
}

function makeDesigner(): ChordRecorder {
  const calls: string[] = [];
  const anyDesigner = {
    openFind: (mode: string) => calls.push(`openFind:${mode}`),
    showFormatCells: (tab?: string) =>
      calls.push(`showFormatCells:${tab ?? ''}`),
    executeCommand: (name: string) => calls.push(`executeCommand:${name}`),
    getCommandState: () => ({ checked: false }),
    invalidate: () => calls.push('invalidate'),
    calculate: (all: boolean) => calls.push(`calculate:${all}`),
  };
  return {
    calls,
    designer: anyDesigner as unknown as Parameters<typeof designerKeyChord>[0],
  };
}

function setPlatform(platform: string, userAgent: string): void {
  Object.defineProperty(globalThis.navigator, 'platform', {
    get: () => platform,
    configurable: true,
  });
  Object.defineProperty(globalThis.navigator, 'userAgent', {
    get: () => userAgent,
    configurable: true,
  });
  vi.stubGlobal('navigator', globalThis.navigator);
}

const ORIGINAL_PLATFORM = Object.getOwnPropertyDescriptor(
  globalThis.navigator,
  'platform',
);
const ORIGINAL_UA = Object.getOwnPropertyDescriptor(
  globalThis.navigator,
  'userAgent',
);

beforeEach(() =>
  setPlatform(
    'Win32',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  ),
);
afterEach(() => {
  if (ORIGINAL_PLATFORM?.get)
    Object.defineProperty(globalThis.navigator, 'platform', ORIGINAL_PLATFORM);
  if (ORIGINAL_UA?.get)
    Object.defineProperty(globalThis.navigator, 'userAgent', ORIGINAL_UA);
  vi.unstubAllGlobals();
});

describe('the Designer shell ignores AltGr (ctrl+alt) chords', () => {
  // The Windows-AltGr form of the Italian-layout keys that type '@', '#', '€', '[', '{':
  // Ctrl+Alt pressed together with the physical key, carrying the produced character as `key`.
  for (const [char, keyCode] of [
    ['@', 186],
    ['#', 192],
    ['€', 69],
    ['[', 219],
    ['{', 219],
  ] as [string, number][]) {
    it(`AltGr typed '${char}' fires no chord and stays un-prevented (the browser inserts it)`, () => {
      const { calls, designer } = makeDesigner();
      const event = new KeyboardEvent('keydown', {
        key: char,
        keyCode,
        which: keyCode,
        ctrlKey: true,
        altKey: true,
        bubbles: true,
        cancelable: true,
      });
      expect(designerKeyChord(designer, event)).toBe(false);
      expect(calls).toEqual([]);
      expect(event.defaultPrevented).toBe(false);
    });
  }

  it('the plain Ctrl chord on the same physical key still fires on a Windows page', () => {
    const { calls, designer } = makeDesigner();
    const event = new KeyboardEvent('keydown', {
      key: 'f',
      keyCode: 70,
      which: 70,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    expect(designerKeyChord(designer, event)).toBe(true);
    expect(calls).toEqual(['openFind:find']);
    expect(event.defaultPrevented).toBe(true);
  });
});
