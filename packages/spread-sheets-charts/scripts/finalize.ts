import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.charts.d.ts', 'dist/gc.spread.sheets.charts.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.sheets.charts.umd.js', 'dist/gc.spread.sheets.charts.min.js');
