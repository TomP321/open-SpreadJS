import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.slicers.d.ts', 'dist/gc.spread.sheets.slicers.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.sheets.slicers.umd.js', 'dist/gc.spread.sheets.slicers.min.js');
