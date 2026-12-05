/**
 * Entry per script tag, compilata come `dist/<file-prefix>.sheets.resources.it.min.js`
 * (con il nome file del componente di riferimento). Carica prima il core,
 * poi questo file: registra `it-it` (cultura e testi UI) sul globale
 * `window.GC` del core. CommonJS e AMD usano il peer del core;
 * con un bundler importa invece l’entry del pacchetto.
 */
import { registerItalian, resources } from './register.ts';

declare const module: { exports: unknown } | undefined;
declare const require: ((id: string) => unknown) | undefined;
declare const define:
  | (((deps: string[], factory: (core: unknown) => void) => void) & {
      amd?: unknown;
    })
  | undefined;

if (typeof module === 'object' && module && typeof require === 'function') {
  registerItalian(require('@mescius/spread-sheets'));
  module.exports = resources;
} else if (typeof define === 'function' && define.amd)
  define(['@mescius/spread-sheets'], (core) => {
    registerItalian(core);
    return resources;
  });
else {
  // Il caricamento via script tag fornisce GC, assente dal tipo standard di globalThis.
  const GC = (globalThis as typeof globalThis & { GC?: unknown }).GC;
  if (!GC)
    throw new Error(
      'Load the spreadsheet core before the it-it resources plugin',
    );
  registerItalian(GC);
}
