import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.sheets.barcode.d.ts',
  'dist/gc.spread.sheets.barcode.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.sheets.barcode.umd.js',
  'dist/gc.spread.sheets.barcode.min.js',
);
