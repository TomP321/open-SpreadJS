/**
 * Shim di build per il solo bundle script tag (IIFE/UMD): mappa react
 * sul globale window.React della pagina. Vedi gli umd-shims del wrapper React.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
if (!root.React)
  throw new Error(
    'Sheetsmith Designer React UMD: the page must load the React UMD build (window.React) before this script.',
  );
module.exports = root.React;
