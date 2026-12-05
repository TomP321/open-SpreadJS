/**
 * Entry per script tag, compilata in `dist/<file-prefix>.calcengine.languagepackages.min.js`
 * (nome del file del componente di riferimento). Carica prima il core, poi
 * questo file: verifica il core sul `window.GC` disponibile. CommonJS e AMD
 * sono gestiti come negli add-on I/O e barcode; con un bundler usa invece il barrel.
 */
import { install } from './install.ts';

declare const module: { exports: unknown } | undefined;
declare const require: ((id: string) => unknown) | undefined;
declare const define:
  | (((deps: string[], factory: (core: unknown) => void) => void) & {
      amd?: unknown;
    })
  | undefined;

if (typeof module === 'object' && module && typeof require === 'function') {
  install(require('@mescius/spread-sheets'));
  module.exports = {};
} else if (typeof define === 'function' && define.amd)
  define(['@mescius/spread-sheets'], install);
else {
  // L’host dello script tag fornisce GC, assente dal tipo standard di globalThis.
  const GC = (globalThis as typeof globalThis & { GC?: unknown }).GC;
  if (!GC)
    throw new Error(
      'Load the spreadsheet core before the languagepackages plugin',
    );
  install(GC);
}
