// @vitest-environment jsdom
/**
 * TASK 129 — long-session stability unit tests for the Designer lifecycle.
 *
 * `Designer.bind()` registers handlers on the module-level `globalEvents` bus so
 * events fired from any module (`emitDesignerEvent`) reach every live designer.
 * Before the TASK 129 fix `destroy()`/`unbindAll()` cleared only the instance's
 * `events` map, so every create/destroy cycle left its handlers on the global bus:
 * destroyed designers stayed reachable (a leak per cycle) and kept receiving
 * events. These tests pin the cleanup invariant.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { globalEvents } from '../lib/designer-registry.ts';
import { stubCanvas2d } from './canvas-stub.js';

// The Designer builds a Workbook with its canvas renderer; jsdom has no 2D backend.
stubCanvas2d();
(globalThis as Record<string, unknown>).ResizeObserver ??= class {
  observe(): void {
    /* no-op */
  }
  unobserve(): void {
    /* no-op */
  }
  disconnect(): void {
    /* no-op */
  }
};
(globalThis as Record<string, unknown>).matchMedia ??= (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
});
(globalThis as Record<string, unknown>).GC = GC;

function countHandlers(): number {
  let total = 0;
  for (const set of globalEvents.values()) total += set.size;
  return total;
}

describe('Designer destroy cleans the global event bus (TASK 129)', () => {
  let host: HTMLDivElement;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
  });
  afterEach(() => {
    host.remove();
  });

  it('unbindAll removes the handlers this designer registered from globalEvents', () => {
    const designer = new Designer(host) as unknown as {
      bind: (type: string, fn: () => void) => void;
      unbindAll: () => void;
    };
    const before = countHandlers();
    const handler = (): void => undefined;
    designer.bind('CustomTask129', handler);
    expect(globalEvents.get('CustomTask129')?.has(handler)).toBe(true);
    designer.unbindAll();
    expect(globalEvents.get('CustomTask129')?.has(handler)).toBeFalsy();
    // The bus may still hold handlers bound through other instances/APIs, but it
    // must not have grown: no residue from this designer.
    expect(countHandlers()).toBeLessThanOrEqual(before);
    // Unmount the React root (TASK 139b): the constructor's concurrent-mode render would
    // otherwise still be scheduled when this file's environment is torn down, and its commit
    // flush (`prepareForCommit` → `window`) surfaces as an unhandled error in a later file.
    (designer as unknown as { destroy: () => void }).destroy();
  });

  it('destroy() drops its own handlers and does not grow the bus over cycles', () => {
    const baseline = countHandlers();
    for (let cycle = 0; cycle < 5; cycle++) {
      const designer = new Designer(host);
      (
        designer as unknown as { bind: (t: string, f: () => void) => void }
      ).bind('Task129Cycle', () => undefined);
      designer.destroy();
    }
    expect(globalEvents.get('Task129Cycle')?.size ?? 0).toBe(0);
    expect(countHandlers()).toBeLessThanOrEqual(baseline);
  });

  it('destroy() unbinds every workbook event the designer bound', () => {
    const baseline = countHandlers();
    const designer = new Designer(host);
    const workbook = designer.getWorkbook();
    designer.destroy();
    // After destroy() the workbook answers reads like the reference (TASK 127 measured: no throw,
    // getActiveSheet() is null), so emitting on it must stay harmless...
    expect(workbook.getActiveSheet()).toBeNull();
    expect(() => {
      (
        workbook as unknown as { _emit?: (t: string, e: unknown) => void }
      )._emit?.('selectionChanged', { sheet: workbook.getActiveSheet() });
    }).not.toThrow();
    // ...and the global bus holds no residue of this designer (no growth per cycle).
    expect(countHandlers()).toBeLessThanOrEqual(baseline);
  });
});
