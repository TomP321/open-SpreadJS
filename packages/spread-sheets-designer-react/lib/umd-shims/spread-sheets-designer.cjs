/**
 * Shim di build per il solo bundle script tag (IIFE/UMD): mappa
 * il Designer, sotto il nome di riferimento spread-sheets-designer, sul namespace
 * window.GC.Spread.Sheets.Designer installato dal bundle script tag del Designer.
 * Gli import nominati (Designer) risolvono le sue proprietà.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
var designer =
  root.GC &&
  root.GC.Spread &&
  root.GC.Spread.Sheets &&
  root.GC.Spread.Sheets.Designer;
if (!designer || typeof designer.Designer !== 'function')
  throw new Error(
    'Sheetsmith Designer React UMD: the page must load the SpreadJS Designer bundle (GC.Spread.Sheets.Designer) before this script.',
  );
module.exports = designer;
