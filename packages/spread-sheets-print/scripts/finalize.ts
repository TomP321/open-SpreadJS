import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.sheets.print.d.ts',
  'dist/gc.spread.sheets.print.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.sheets.print.umd.js',
  'dist/gc.spread.sheets.print.min.js',
);
