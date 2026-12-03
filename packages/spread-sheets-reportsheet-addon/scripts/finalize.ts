import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.report.reportsheet.d.ts', 'dist/gc.spread.report.reportsheet.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.report.reportsheet.umd.js', 'dist/gc.spread.report.reportsheet.min.js');
