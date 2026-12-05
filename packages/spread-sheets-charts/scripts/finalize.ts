import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.sheets.charts.d.ts',
  'dist/gc.spread.sheets.charts.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.sheets.charts.umd.js',
  'dist/gc.spread.sheets.charts.min.js',
);
