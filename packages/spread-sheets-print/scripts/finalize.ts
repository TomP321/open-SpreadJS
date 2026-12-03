import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.print.d.ts', 'dist/gc.spread.sheets.print.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.sheets.print.umd.js', 'dist/gc.spread.sheets.print.min.js');
