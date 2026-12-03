import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.sheets.pdf.d.ts', 'dist/gc.spread.sheets.pdf.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.sheets.pdf.umd.js', 'dist/gc.spread.sheets.pdf.min.js');
