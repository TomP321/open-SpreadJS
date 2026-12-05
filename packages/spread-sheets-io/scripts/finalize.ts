import fs from 'node:fs';
fs.copyFileSync(
  'dist/gc.spread.sheets.io.d.ts',
  'dist/gc.spread.sheets.io.d.cts',
);
// Il bundle per browser (script-tag) è pubblicato anche con il nome file di riferimento,
// così un'app che riutilizza i percorsi <script> risolve lo stesso URL.
fs.copyFileSync(
  'dist/gc.spread.sheets.io.umd.js',
  'dist/gc.spread.sheets.io.min.js',
);
