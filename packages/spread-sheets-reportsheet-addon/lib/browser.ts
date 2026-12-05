/**
 * Entry per script tag, compilata come `dist/<file-prefix>.report.reportsheet.min.js`
 * (con il nome file del componente di riferimento). Carica prima il core,
 * poi questo file: l’add-on usa il globale `window.GC` del core.
 * CommonJS e AMD sono gestiti come negli add-on I/O e barcode;
 * con un bundler importa invece l’entry del pacchetto.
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
  // Il caricamento via script tag fornisce GC, assente dal tipo standard di globalThis.
  const GC = (globalThis as typeof globalThis & { GC?: unknown }).GC;
  if (!GC)
    throw new Error(
      'Load the spreadsheet core before the reportsheet-addon plugin',
    );
  install(GC);
}
