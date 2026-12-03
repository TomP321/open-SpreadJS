import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.ganttsheet.d.ts', 'dist/gc.spread.sheets.ganttsheet.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.sheets.ganttsheet.umd.js', 'dist/gc.spread.sheets.ganttsheet.min.js');
