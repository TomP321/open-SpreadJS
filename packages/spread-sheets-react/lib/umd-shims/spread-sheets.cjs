/**
 * Shim di build per il solo bundle script tag (IIFE/UMD): mappa
 * il core, sotto il nome di riferimento spread-sheets, sul globale window.GC
 * della pagina, installato dal bundle browser del core in dist/. Vedi react.cjs.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
if (!root.GC)
  throw new Error(
    'Sheetsmith React UMD: the page must load the SpreadJS core (window.GC) before this script.',
  );
module.exports = { GC: root.GC };
