import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.sheets.tablesheet.d.ts',
  'dist/gc.spread.sheets.tablesheet.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.sheets.tablesheet.umd.js',
  'dist/gc.spread.sheets.tablesheet.min.js',
);
