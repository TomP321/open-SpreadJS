import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.shapes.d.ts', 'dist/gc.spread.sheets.shapes.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.sheets.shapes.umd.js', 'dist/gc.spread.sheets.shapes.min.js');
