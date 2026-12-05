import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.sheets.ganttsheet.d.ts',
  'dist/gc.spread.sheets.ganttsheet.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.sheets.ganttsheet.umd.js',
  'dist/gc.spread.sheets.ganttsheet.min.js',
);
