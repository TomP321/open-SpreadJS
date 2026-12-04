/**
 * Build-time shim for the script-tag (IIFE/UMD) bundle only: maps `react`
 * onto the page's `window.React` global. See the react wrapper's umd-shims.
 */
var root;
if (typeof globalThis !== 'undefined') root = globalThis;
else if (typeof window !== 'undefined') root = window;
else root = {};
if (!root.React) throw new Error('OpenSheets Designer React UMD: the page must load the React UMD build (window.React) before this script.');
module.exports = root.React;
