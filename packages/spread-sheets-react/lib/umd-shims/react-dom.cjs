/**
 * Shim di build per il solo bundle script tag (IIFE/UMD): mappa
 * react-dom sul globale window.ReactDOM della pagina. Il wrapper oggi
 * non importa react-dom; l’alias mantiene completo il contratto script tag
 * affinché un futuro import risolva lo stesso globale della pagina.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
if (!root.ReactDOM)
  throw new Error(
    'Sheetsmith React UMD: the page must load the ReactDOM UMD build (window.ReactDOM) before this script.',
  );
module.exports = root.ReactDOM;
