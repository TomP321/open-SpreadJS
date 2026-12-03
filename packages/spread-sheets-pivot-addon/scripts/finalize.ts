import fs from 'node:fs';
fs.copyFileSync('dist/gc.spread.pivot.pivottables.d.ts', 'dist/gc.spread.pivot.pivottables.d.cts');
// Preserve both published script-tag paths.
fs.copyFileSync('dist/gc.spread.pivot.pivottables.umd.js', 'dist/gc.spread.pivot.pivottables.min.js');
