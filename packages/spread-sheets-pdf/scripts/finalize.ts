import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.sheets.pdf.d.ts',
  'dist/gc.spread.sheets.pdf.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.sheets.pdf.umd.js',
  'dist/gc.spread.sheets.pdf.min.js',
);
