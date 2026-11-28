/**
 * TASK 120 (RC4 sweep, paired failure task112-shortcuts.spec "Ctrl+F opens find/replace;
 * Ctrl+1, Ctrl+K and Ctrl+H stay inert like the trial"): the chord helper must open Format
 * Cells ONLY for Cmd+1 on a Mac host. TASK 112 measured the Windows trial (`?platform=win`)
 * ignoring Ctrl+1 entirely — the sweep re-measured it live on `?side=official`: a click-focused
 * grid opens NO dialog on Ctrl+1. The Ctrl+1 chord therefore carries the same `isMacHost()`
 * gate as Ctrl+H; a Windows page must stay inert.
 */
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { designerKeyChord } from '../src/app-helpers.js';

function setPlatform(platform: string, userAgent: string): void {
  Object.defineProperty(globalThis.navigator, 'platform', { get: () => platform, configurable: true });
  Object.defineProperty(globalThis.navigator, 'userAgent', { get: () => userAgent, configurable: true });
}
const ORIGINAL_PLATFORM = Object.getOwnPropertyDescriptor(globalThis.navigator, 'platform');
const ORIGINAL_UA = Object.getOwnPropertyDescriptor(globalThis.navigator, 'userAgent');

function makeDesigner() {
  const calls: string[] = [];
  const designer = {
    openFind: (mode: string) => calls.push(`openFind:${mode}`),
    showFormatCells: (tab?: string) => calls.push(`showFormatCells:${tab ?? ''}`),
    executeCommand: (name: string) => calls.push(`executeCommand:${name}`),
    getCommandState: () => ({ checked: false }),
    invalidate: () => calls.push('invalidate'),
    calculate: (all: boolean) => calls.push(`calculate:${all}`),
  } as never;
  return { calls, designer };
}

beforeEach(() => setPlatform('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'));
afterEach(() => {
  if (ORIGINAL_PLATFORM?.get) Object.defineProperty(globalThis.navigator, 'platform', ORIGINAL_PLATFORM);
  if (ORIGINAL_UA?.get) Object.defineProperty(globalThis.navigator, 'userAgent', ORIGINAL_UA);
});

describe('TASK 120: Ctrl+1 stays inert on Windows like the measured trial', () => {
  it('no Format Cells dialog, nothing prevented', () => {
    const { calls, designer } = makeDesigner();
    const event = new KeyboardEvent('keydown', { key: '1', keyCode: 49, which: 49, ctrlKey: true, bubbles: true, cancelable: true });
    expect(designerKeyChord(designer as never, event)).toBe(false);
    expect(calls).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('Mac host keeps the Cmd+1 chord (TASK 111 measurement)', () => {
    setPlatform('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36');
    const { calls, designer } = makeDesigner();
    const event = new KeyboardEvent('keydown', { key: '1', keyCode: 49, which: 49, metaKey: true, bubbles: true, cancelable: true });
    expect(designerKeyChord(designer as never, event)).toBe(true);
    expect(calls).toEqual(['showFormatCells:']);
    expect(event.defaultPrevented).toBe(true);
  });
});
