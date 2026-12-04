/**
 * Script-tag entry, built as `dist/<file-prefix>.calcengine.languagepackages.min.js` (the official file name).
 * Mirrors the trial's load recipe: `<script>` the core, then this file; the add-in attaches
 * to the `window.GC` it finds. CommonJS/AMD consumers of this same file are handled like the
 * IO and barcode add-ins do it, and bundlers should import the package entry instead.
 */
import { install } from './install.ts';

declare const module: { exports: unknown } | undefined;
declare const require: ((id: string) => unknown) | undefined;
declare const define: (((deps: string[], factory: (core: unknown) => void) => void) & { amd?: unknown }) | undefined;

if (typeof module === 'object' && module && typeof require === 'function') {
  install(require('@mescius/spread-sheets'));
  module.exports = {};
}
else if (typeof define === 'function' && define.amd) define(['@mescius/spread-sheets'], install);
else {
  // The script-tag host injects GC; it is not part of the standard globalThis type.
  const GC = (globalThis as typeof globalThis & { GC?: unknown }).GC;
  if (!GC) throw new Error('Load the spreadsheet core before the languagepackages plugin');
  install(GC);
}
