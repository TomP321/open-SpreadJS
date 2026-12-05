import { GC as core } from '@mescius/spread-sheets';
import type { GCRoot } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

// TASK 72: the trial registers the `BC_*` barcode formulas when the barcode add-in package
// (`@mescius/spread-sheets-barcode`) loads, never from the core (black-box: core-only evaluates
// `BC_QRCODE("x")` as `#NAME?`; after the add-in loads it evaluates the barcode record). Our
// Designer bundles that add-in feature, so loading the Designer registers the formula layer on
// the paired core — the same point the add-in occupies in the official install. TASK 73 moved
// the registration behind the core's non-enumerable `_registerBarcodeFunctions` hook, which is
// exactly what the published `@sheetsmith/spread-sheets-barcode` add-in calls.
{
  const register = sheetsNamespace(core)._registerBarcodeFunctions;
  if (typeof register === 'function') register();
  else
    console.warn(
      '[Sheetsmith Designer] the paired core exposes no _registerBarcodeFunctions hook; BC_* formulas stay #NAME?',
    );
}

/**
 * The core namespace a Designer instance runs against (GAP-52-2).
 *
 * Preference order, so that both supported installs share the workbook class of the core the
 * application actually uses:
 * 1. `globalThis.GC` when it already carries `Spread.Sheets.Workbook` — the script-tag install
 *    (`dist/<file-prefix>.sheets.designer.all.min.js` against a core `<script>`), where the page's
 *    own `window.GC` created the app's workbooks, and `GC.Spread.Sheets.findControl(host)` must
 *    resolve the designer's workbook through that namespace;
 * 2. otherwise the core namespace this package imports — the bundler install, where the
 *    application imports the aliased core (the reference `spread-sheets` package) and never sets a global.
 *    With the designer package referencing that same specifier (GAP-52-1) this is literally the
 *    same object the application imported, so no consumer-side alias bridge is needed.
 */
export function designerCore(): GCRoot | undefined {
  // Script-tag consumers may install GC without a declaration on globalThis.
  const globalGC = (globalThis as { GC?: GCRoot }).GC;
  if (globalGC?.Spread?.Sheets?.Workbook) return globalGC;
  if (core?.Spread?.Sheets?.Workbook) return core;
  return globalGC ?? core;
}

/** The GC namespace objects the designer reads `DesignerResources` from and mounts `Designer` onto (installed by `installDesigner()`, not part of the core contract). */
export interface SheetsNamespaceExtras {
  Designer?: unknown;
  DesignerResources?: Record<string, unknown>;
  /** Hidden, non-enumerable barcode-layer hook of the core (TASK 73; the add-in package calls it the same way). */
  _registerBarcodeFunctions?: () => void;
  /** Hidden hook of the core that switches on the Designer serialization behaviour (eager printInfo,
   *  shared-formula coalescing — TASK 75); `installDesigner()` calls it, tests use it to measure the
   *  exact trial JSON shape without mounting a Designer. */
  _setDesignerSerialization?: (on: boolean) => void;
  /** Hidden hook of the core exposing the cell-editor/`FormulaTextBox` formula colourer (TASK 91):
   *  the Designer formula bar renders its syntax colouring from exactly these segments. */
  _formulaColorSegments?: (text: string) => { text: string; color?: string }[];
  /** Hidden hook of the core answering the `General` text of a value (TASK 91: what the bar shows
   *  for a selected non-formula cell — culture separators, `TRUE`/`FALSE`, General dates). */
  _generalText?: (value: unknown) => string;
}
export function sheetsNamespace(
  gc: GCRoot,
): SheetsNamespaceExtras & GCRoot['Spread']['Sheets'] {
  return extendView<SheetsNamespaceExtras, GCRoot['Spread']['Sheets']>(
    gc.Spread.Sheets,
  );
}

/* -------------------------------------------------------- namespace views --- */

/** `GC.Spread.Common.UserManager` with the core's internal display-name cache (used by the threaded-comments panel for mention blocks). */
export interface UserManagerView {
  _knownNameSync?(userId?: string): string | undefined;
}
export function userManager(
  gc: GCRoot | undefined,
): (UserManagerView & object) | undefined {
  const manager = gc?.Spread?.Common?.UserManager;
  return manager === undefined
    ? undefined
    : extendView<UserManagerView, NonNullable<typeof manager>>(manager);
}
