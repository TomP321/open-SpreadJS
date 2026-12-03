import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.io.d.ts', 'dist/gc.spread.sheets.io.d.cts');
// The browser (script-tag) bundle is also published under the official file name so an
// application that copied the official <script> paths resolves the same URL.
fs.copyFileSync('dist/gc.spread.sheets.io.umd.js', 'dist/gc.spread.sheets.io.min.js');
