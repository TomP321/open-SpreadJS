/**
 * Shared helpers and small view-model types for the designer shell components
 * (ribbon, menus, panels, context menu). Extracted from `app.tsx` unchanged;
 * every UI module resolves `Designer` to the structural `DesignerApi` so no
 * component module imports the class file.
 */
import type { GCRoot } from './core-internals.ts';

export { isMacHost, commandModifier } from './app-helpers/platform.ts';
export { designerKeyChord } from './app-helpers/keyboard-chords.ts';
export { designerOutlineChord } from './app-helpers/outline-chord.ts';
export { designerRibbonAccessKey } from './app-helpers/ribbon-access-key.ts';
export type {
  SelectableObject,
  HostableObject,
} from './app-helpers/floating-objects.ts';
export { hostElementsOf } from './app-helpers/floating-objects.ts';

/** The GC namespace object the core installed globally. */
export function globalGC(): GCRoot | undefined {
  // GC is an optional script-tag global, absent from the standard globalThis type.
  return (globalThis as { GC?: GCRoot }).GC;
}

export {
  resource,
  commandOf,
  commandText,
  commandTitle,
  isBig,
} from './app-helpers/command-presentation.ts';
export {
  contextualTriggers,
  setContextualTrigger,
  contextualTrigger,
  contextualTabVisible,
  currentRibbon,
} from './app-helpers/contextual-ribbon.ts';
export { useRibbonWidth } from './app-helpers/ribbon-width.ts';
export { openRibbonMenu } from './app-helpers/ribbon-menu.ts';

export function columnName(col: number): string {
  let out = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}
