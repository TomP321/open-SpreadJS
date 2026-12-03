import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.calcengine.languagepackages.d.ts', 'dist/gc.spread.calcengine.languagepackages.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.calcengine.languagepackages.umd.js', 'dist/gc.spread.calcengine.languagepackages.min.js');
