/**
 * Build-time shim for the script-tag (IIFE/UMD) bundle only: maps
 * the Designer under the reference `spread-sheets-designer` package name onto the page's
 * `window.GC.Spread.Sheets.Designer` namespace installed by the designer's
 * script-tag bundle. Named imports (`Designer`) resolve to its properties.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
var designer = root.GC && root.GC.Spread && root.GC.Spread.Sheets && root.GC.Spread.Sheets.Designer;
if (!designer || typeof designer.Designer !== 'function')
  throw new Error('OpenSheets Designer React UMD: the page must load the SpreadJS Designer bundle (GC.Spread.Sheets.Designer) before this script.');
module.exports = designer;
