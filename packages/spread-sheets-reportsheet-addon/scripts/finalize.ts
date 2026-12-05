import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.report.reportsheet.d.ts',
  'dist/gc.spread.report.reportsheet.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.report.reportsheet.umd.js',
  'dist/gc.spread.report.reportsheet.min.js',
);
