import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.calcengine.languagepackages.d.ts',
  'dist/gc.spread.calcengine.languagepackages.d.cts',
);
// Mantiene entrambi i percorsi pubblicati per gli script tag.
fs.copyFileSync(
  'dist/gc.spread.calcengine.languagepackages.umd.js',
  'dist/gc.spread.calcengine.languagepackages.min.js',
);
