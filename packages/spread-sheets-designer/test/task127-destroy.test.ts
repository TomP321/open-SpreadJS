// @vitest-environment jsdom
/*
 * TASK 127 (React wrapper drop-in, `.probe/t127`): black-box measurement of the official
 * Designer's post-destroy state through the public API — after `destroy()` the reference
 * answers `undefined` from `getWorkbook()` (probed on `?side=official`: the wrapper's
 * unmount snapshot showed `designerAlive: false` there, while ours still returned the
 * destroyed workbook). The React wrapper's StrictMode cycle (mount → unmount → mount)
 * depends on that marker to prove the previous designer instance is gone.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.js';

describe('Designer destroy() (TASK 127 official parity)', () => {
  it('releases the workbook reference so getWorkbook() answers undefined after destroy', () => {
    stubCanvas2d();
    (globalThis as any).ResizeObserver ??= class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    };
    const host = document.createElement('div');
    document.body.appendChild(host);
    const designer = new Designer(host) as unknown as {
      destroy(): void;
      getWorkbook(): unknown;
    };
    expect(designer.getWorkbook()).toBeTruthy();
    designer.destroy();
    expect(designer.getWorkbook()).toBeUndefined();
    expect(() => designer.destroy()).not.toThrow();
    host.remove();
  });
});
