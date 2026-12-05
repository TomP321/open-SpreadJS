/**
 * Shim di build per il solo bundle script tag (IIFE/UMD): il bundler
 * risolve react qui invece del pacchetto npm e questo file fornisce
 * il globale window.React della pagina installato dalla build UMD di React.
 * CommonJS volutamente: esbuild lo incorpora e l’interoperabilità copia
 * tutte le proprietà enumerabili del globale nel namespace visto dal wrapper.
 * Non viene mai importato dai sorgenti TS né sottoposto al typecheck.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
if (!root.React)
  throw new Error(
    'Sheetsmith React UMD: the page must load the React UMD build (window.React) before this script.',
  );
module.exports = root.React;
