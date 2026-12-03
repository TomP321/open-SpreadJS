export default [
  {
    entry: { index: 'lib/main.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    target: 'es2022',
    clean: false,
  },
  {
    // Script-tag bundle under the official file name (see lib/browser.ts).
    entry: { 'gc.spread.sheets.designer.resource.en': 'lib/browser.ts' },
    format: ['iife'],
    outExtension: () => ({ js: '.min.js' }),
    minify: true,
    target: 'es2022',
    platform: 'browser',
  },
];
