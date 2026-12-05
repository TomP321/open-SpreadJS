/**
 * Wires the slicer feature into the library:
 *  - registers the public classes on the GC.Spread.Sheets.Slicers and
 *    GC.Spread.Slicers namespace objects (before installFallbacks runs);
 *  - paints every sheet slicer after each renderer frame (the core renderer
 *    files are untouched; we only wrap WorkbookRenderer.prototype.paint);
 *  - adds the workbook-level pieces declared in the contract
 *    (customSlicerThemes / customTimelineThemes, tableSlicerCaches in JSON).
 * Renderer/workbook bindings are only touched inside functions because the
 * core modules form import cycles that may still be evaluating at import time.
 */
import type { WorkbookRenderer } from '../../rendering.ts';
import type { Workbook } from '../../workbook.ts';
import {
  CustomSlicerThemeManager,
  CustomTimelineThemeManager,
} from './themes-manager.ts';
import type { JsonRecord } from '../../serialization.ts';
import { asRecord } from '../../object-access.ts';
import { applySlicerCaches, collectSlicerCaches } from './install-caches.ts';
import { registerNamespace } from './install-namespace.ts';

// ---- renderer hook: paint all slicers after the regular frame paint.
let rendererInstalled = false;
let RendererClass: typeof WorkbookRenderer | undefined;
let WorkbookClass: typeof Workbook | undefined;

/** Called once from index.ts after the core modules are evaluated (avoids an import cycle). */
export function bindSlicerHosts(
  workbook: typeof Workbook,
  renderer: typeof WorkbookRenderer,
): void {
  WorkbookClass = workbook;
  RendererClass = renderer;
  installSlicers();
}

function installRendererHook(): void {
  if (rendererInstalled) return;
  if (!RendererClass) return; // bound later by index.ts
  rendererInstalled = true;
  // The patch marker is intentionally stored on the original renderer prototype.
  const rendererProto = RendererClass.prototype;
  const rendererState = asRecord(rendererProto);
  if (rendererState.__slicersPaintPatched) return;
  const originalPaint = rendererProto.paint;
  rendererProto.paint = function patchedPaint(this: WorkbookRenderer): void {
    originalPaint.call(this);
    paintSheetSlicers(this);
  };
  rendererState.__slicersPaintPatched = true;
}

function paintSheetSlicers(view: WorkbookRenderer): void {
  const sheet = view.sheet;
  if (!sheet || !sheet.slicers || sheet.slicers._count() === 0) return;
  if (view.workbook.isPaintSuspended()) return;
  sheet.slicers._paint(view);
}

// ---- workbook-level members (installed lazily; see the header comment).
let workbookInstalled = false;

function installWorkbookMembers(): void {
  if (workbookInstalled) return;
  if (!WorkbookClass) return; // bound later by index.ts
  workbookInstalled = true;
  const workbookProto = asRecord(WorkbookClass.prototype);
  if (workbookProto.__slicersInstalled) return;
  workbookProto.__slicersInstalled = true;
  // Preserve each literal key / constructor pair for lazy prototype getters.
  for (const [key, Ctor] of [
    ['customSlicerThemes', CustomSlicerThemeManager],
    ['customTimelineThemes', CustomTimelineThemeManager],
  ] as const)
    Object.defineProperty(workbookProto, key, {
      configurable: true,
      get(this: Workbook): unknown {
        const holder = asRecord(this);
        if (!holder[`__${key}`]) holder[`__${key}`] = new Ctor(this);
        return holder[`__${key}`];
      },
    });
  // The dynamic prototype wrapper forwards all original arguments and receiver.
  const originalToJSON = workbookProto.toJSON as (
    this: Workbook,
    ...args: unknown[]
  ) => JsonRecord;
  workbookProto.toJSON = function patchedToJSON(
    this: Workbook,
    ...args: unknown[]
  ): JsonRecord {
    const json = originalToJSON.apply(this, args);
    const caches = collectSlicerCaches(this);
    if (caches.length) json.tableSlicerCaches = caches;
    return json;
  };
  // Preserve the original return value and variadic dispatch of the restore hook.
  const originalFromJSON = workbookProto.fromJSON as (
    this: Workbook,
    ...args: unknown[]
  ) => unknown;
  workbookProto.fromJSON = function patchedFromJSON(
    this: Workbook,
    ...args: unknown[]
  ): unknown {
    const result = originalFromJSON.apply(this, args);
    applySlicerCaches(this, asRecord(args[0]));
    return result;
  };
}

/** Idempotent; called from the SlicerCollection constructor and a microtask. */
export function installSlicers(): void {
  registerNamespace();
  installRendererHook();
  installWorkbookMembers();
}

registerNamespace();
if (typeof queueMicrotask === 'function') queueMicrotask(installSlicers);
