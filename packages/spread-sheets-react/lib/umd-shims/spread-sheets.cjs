/**
 * Build-time shim for the script-tag (IIFE/UMD) bundle only: maps
 * the core under the reference `spread-sheets` package name onto the page's `window.GC` global installed by
 * the core's browser bundle in `dist/` script tag. See react.cjs.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
if (!root.GC) throw new Error('OpenSheets React UMD: the page must load the SpreadJS core (window.GC) before this script.');
module.exports = { GC: root.GC };
