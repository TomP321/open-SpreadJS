import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.pivot.pivottables.d.ts',
  'dist/gc.spread.pivot.pivottables.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.pivot.pivottables.umd.js',
  'dist/gc.spread.pivot.pivottables.min.js',
);
