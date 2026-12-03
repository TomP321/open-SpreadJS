import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.barcode.d.ts', 'dist/gc.spread.sheets.barcode.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.sheets.barcode.umd.js', 'dist/gc.spread.sheets.barcode.min.js');
