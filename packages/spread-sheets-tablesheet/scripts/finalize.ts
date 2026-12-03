import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.tablesheet.d.ts', 'dist/gc.spread.sheets.tablesheet.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.sheets.tablesheet.umd.js', 'dist/gc.spread.sheets.tablesheet.min.js');
