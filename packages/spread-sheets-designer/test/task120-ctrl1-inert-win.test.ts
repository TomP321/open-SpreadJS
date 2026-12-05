/**
 * TASK 120 (RC4 sweep, paired failure task112-shortcuts.spec "Ctrl+F opens find/replace;
 * Ctrl+1, Ctrl+K and Ctrl+H stay inert like the trial"): TASK 112 measured the Windows trial
 * (`?platform=win`) ignoring Ctrl+1 entirely — the sweep re-measured it live on `?side=official`:
 * a click-focused grid opens NO dialog on Ctrl+1. TASK 143 re-measured the Mac side (battery
 * `f-ctrl-1`): Cmd+1 is inert there too, so the chord helper stays inert on both platforms.
 */
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { designerKeyChord } from '../lib/app-helpers.ts';

function setPlatform(platform: string, userAgent: string): void {
  Object.defineProperty(globalThis.navigator, 'platform', {
    get: () => platform,
    configurable: true,
  });
  Object.defineProperty(globalThis.navigator, 'userAgent', {
    get: () => userAgent,
    configurable: true,
  });
}
const ORIGINAL_PLATFORM = Object.getOwnPropertyDescriptor(
  globalThis.navigator,
  'platform',
);
const ORIGINAL_UA = Object.getOwnPropertyDescriptor(
  globalThis.navigator,
  'userAgent',
);

function makeDesigner() {
  const calls: string[] = [];
  const designer = {
    openFind: (mode: string) => calls.push(`openFind:${mode}`),
    showFormatCells: (tab?: string) =>
      calls.push(`showFormatCells:${tab ?? ''}`),
    executeCommand: (name: string) => calls.push(`executeCommand:${name}`),
    getCommandState: () => ({ checked: false }),
    invalidate: () => calls.push('invalidate'),
    calculate: (all: boolean) => calls.push(`calculate:${all}`),
  } as never;
  return { calls, designer };
}

beforeEach(() =>
  setPlatform('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'),
);
afterEach(() => {
  if (ORIGINAL_PLATFORM?.get)
    Object.defineProperty(globalThis.navigator, 'platform', ORIGINAL_PLATFORM);
  if (ORIGINAL_UA?.get)
    Object.defineProperty(globalThis.navigator, 'userAgent', ORIGINAL_UA);
});

describe('TASK 120: Ctrl+1 stays inert on Windows like the measured trial', () => {
  it('no Format Cells dialog, nothing prevented', () => {
    const { calls, designer } = makeDesigner();
    const event = new KeyboardEvent('keydown', {
      key: '1',
      keyCode: 49,
      which: 49,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    expect(designerKeyChord(designer as never, event)).toBe(false);
    expect(calls).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('Mac host: Cmd+1 stays inert as well (TASK 143 re-measurement, battery `f-ctrl-1`)', () => {
    setPlatform(
      'MacIntel',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    );
    const { calls, designer } = makeDesigner();
    const event = new KeyboardEvent('keydown', {
      key: '1',
      keyCode: 49,
      which: 49,
      metaKey: true,
      bubbles: true,
      cancelable: true,
    });
    expect(designerKeyChord(designer as never, event)).toBe(false);
    expect(calls).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });
});
