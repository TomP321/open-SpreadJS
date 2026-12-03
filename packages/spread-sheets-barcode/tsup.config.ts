// No `clean`: tsup runs the configs concurrently and `clean: true` could delete the sibling's just-written
// script-tag bundle (it did for the React wrapper, 2026-11-30); the output files are rewritten in place.
export default [
  { entry: { 'gc.spread.sheets.barcode': 'lib/main.ts' }, format: ['esm', 'cjs'], external: ['@mescius/spread-sheets'], outExtension: ({ format }: { format: string }) => ({ js: format === 'esm' ? '.esm.js' : '.cjs' }), target: 'es2022' },
  { entry: { 'gc.spread.sheets.barcode.umd': 'lib/browser.ts' }, format: ['iife'], esbuildOptions(options: { external?: string[] }) { options.external = ['@mescius/spread-sheets']; }, outExtension: () => ({ js: '.js' }), target: 'es2022', platform: 'browser' },
];
