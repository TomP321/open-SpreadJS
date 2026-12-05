// @vitest-environment jsdom
/**
 * TASK 129 — long-session stability unit tests for the core.
 *
 * Module-level caches outlive every workbook, so in an all-day session they must
 * be BOUNDED (an Office user opens dozens of files; each carries new data-URL
 * images and font/zoom variants). These tests pin the caps plus the create/
 * destroy cleanup invariants: after `Workbook.destroy()` no DOM node, no queued
 * repaint and no live observer may survive.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import type { CommandOptions } from '../lib/commands.ts';
import { cachedImage, _cachedImageCount } from '../lib/features/image-cache.ts';
import {
  fontMetrics,
  _fontMetricsCacheSize,
} from '../lib/rendering-geometry.ts';
import { ModelShape } from '../lib/features/shapes.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

stubCanvas2d();
const { Workbook } = GC.Spread.Sheets;

describe('bounded caches (TASK 129)', () => {
  it('cachedImage caps the shared decode cache (LRU by insertion order)', () => {
    const RealImage = globalThis.Image;
    let created = 0;
    (globalThis as Record<string, unknown>).Image = function (this: unknown) {
      created++;
      return new RealImage();
    };
    try {
      for (let i = 0; i < 400; i++)
        cachedImage(`data:image/png;base64,task129-${i}`, () => undefined);
      expect(_cachedImageCount()).toBeLessThanOrEqual(64);
      expect(created).toBe(400);
      // the most recent source is still cached: no new decode
      cachedImage('data:image/png;base64,task129-399', () => undefined);
      expect(created).toBe(400);
      // the oldest sources were evicted: re-decoding them starts a fresh load
      cachedImage('data:image/png;base64,task129-0', () => undefined);
      expect(created).toBe(401);
      expect(_cachedImageCount()).toBeLessThanOrEqual(64);
    } finally {
      globalThis.Image = RealImage;
    }
  });

  it('fontMetrics caps the module-level metrics cache', () => {
    for (let i = 0; i < 3000; i++) fontMetrics(`11.${i}pt Arial${i % 7}`);
    expect(_fontMetricsCacheSize()).toBeLessThanOrEqual(2048);
  });

  it('ModelShape bounds its picture decode cache', () => {
    for (let i = 0; i < 200; i++)
      ModelShape._rememberImage(
        `data:image/png;base64,shape-${i}`,
        new Image(),
      );
    expect(ModelShape._imageCacheSize()).toBeLessThanOrEqual(64);
    // re-remembering an existing source refreshes its LRU position, no growth
    ModelShape._rememberImage('data:image/png;base64,shape-199', new Image());
    expect(ModelShape._imageCacheSize()).toBeLessThanOrEqual(64);
  });
});

describe('workbook destroy cleanup (TASK 129)', () => {
  let host: HTMLDivElement;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
  });

  it('leaves no canvas/DOM residue, no queued repaint and no live observer', () => {
    const observers: { disconnected: number }[] = [];
    const realObserver = globalThis.ResizeObserver;
    (globalThis as Record<string, unknown>).ResizeObserver = class {
      private readonly self = observers;
      disconnected = 0;
      constructor() {
        this.self.push(this);
      }
      observe(): void {
        /* no-op */
      }
      unobserve(): void {
        /* no-op */
      }
      disconnect(): void {
        this.disconnected++;
      }
    };
    const domBase = document.getElementsByTagName('*').length;
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame');
    try {
      const wb = new Workbook(host);
      const s = wb.getActiveSheet();
      for (let r = 0; r < 50; r++) s.setValue(r, 0, `cell ${r}`);
      wb.destroy();
      // no canvases or renderer roots survived in the document
      expect(document.querySelectorAll('canvas').length).toBe(0);
      expect(document.getElementsByTagName('*').length).toBeLessThanOrEqual(
        domBase,
      );
      // the ResizeObserver of the destroyed renderer was disconnected
      expect(observers.every((o) => o.disconnected > 0)).toBe(true);
      // a late invalidation on the destroyed workbook must not queue a frame
      const framesBefore = raf.mock.calls.length;
      wb.options.tabStripRatio = 0.5; // options proxy → invalidateLayout (guarded by `destroyed`)
      expect(wb.getActiveSheet()).toBeNull(); // TASK 127 measured: the reference answers reads with null after destroy()
      expect(raf.mock.calls.length).toBe(framesBefore);
      // destroy is idempotent
      expect(() => wb.destroy()).not.toThrow();
    } finally {
      raf.mockRestore();
      (globalThis as Record<string, unknown>).ResizeObserver = realObserver;
    }
  });

  it('findControl(host) answers null after destroy (no host registry leak)', () => {
    const wb = new Workbook(host);
    expect(GC.Spread.Sheets.findControl(host)).toBe(wb);
    wb.destroy();
    expect(GC.Spread.Sheets.findControl(host)).toBeNull();
  });
});

describe('undo history stays bounded (TASK 129)', () => {
  it('maxSize trims the oldest records and caps later adds', () => {
    const wb = new Workbook();
    const um = wb.undoManager();
    expect(Number.isFinite(um.maxSize())).toBe(true);
    um.maxSize(10);
    let n = 0;
    wb.commandManager().register('t129put', {
      canUndo: true,
      execute: (_ctx: unknown, options: CommandOptions, isUndo: boolean) => {
        const i = options.i as number;
        wb.getActiveSheet().setValue(0, 0, isUndo ? (i > 0 ? i - 1 : null) : i);
        return true;
      },
    });
    for (let i = 0; i < 50; i++)
      wb.commandManager().execute({ cmd: 't129put', i: ++n });
    expect(um.getUndoStack().length).toBeLessThanOrEqual(10);
    // undo still works for the records kept, and stops once they are gone.
    // TASK 139 (battery `g4.undo_on_empty`, official `u1.ret`/`u2.ret` = true): the trial's
    // `undo()` answers `true` even on an empty stack, so the loop is driven by the stack size.
    let undos = 0;
    while (um.canUndo() && um.undo() && undos < 20) undos++;
    expect(undos).toBeLessThanOrEqual(10);
    expect(um.canUndo()).toBe(false);
    expect(um.undo()).toBe(true);
    wb.destroy();
  });
});
