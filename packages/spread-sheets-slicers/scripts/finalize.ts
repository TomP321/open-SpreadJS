import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.sheets.slicers.d.ts',
  'dist/gc.spread.sheets.slicers.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.sheets.slicers.umd.js',
  'dist/gc.spread.sheets.slicers.min.js',
);
