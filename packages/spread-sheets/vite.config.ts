import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

const name = 'gc.spread.sheets';

export default defineConfig(({ mode }) => {
  const browser = mode === 'script-tag';
  const internals = mode === 'internals';
  return {
    plugins: internals
      ? [
          dts({
            entryRoot: 'lib',
            include: [
              'lib/internals.ts',
              'lib/features/shape-geometry.ts',
              'lib/calc/function-catalog.ts',
              'lib/calc/language-packages.ts',
            ],
            bundleTypes: true,
            outDirs: ['dist', { dir: 'dist', moduleFormat: 'cjs' }],
          }),
        ]
      : [],
    build: {
      target: 'es2022',
      // Clean only on the first pass; subsequent formats share dist.
      emptyOutDir: internals,
      minify: true,
      lib: browser
        ? {
            entry: 'lib/browser.ts',
            formats: ['iife'],
            name: 'Sheetsmith',
            fileName: () => `${name}.all.min.js`,
          }
        : {
            entry: internals ? 'lib/internals.ts' : 'lib/main.ts',
            fileName: (format) =>
              internals
                ? `${name}.internals.${format === 'es' ? 'js' : 'cjs'}`
                : `${name}.${format === 'es' ? 'esm.js' : 'cjs'}`,
          },
      rolldownOptions: {
        external: browser ? [] : [/^@noble\/hashes(?:\/|$)/, 'ssf'],
        // Keep ESM unminified for downstream Rollup/Vite 6 consumers:
        // Oxc-compressed ESM can be miscompiled when bundled again.
        output: browser
          ? { exports: 'named', codeSplitting: false }
          : [
              {
                format: 'es',
                exports: 'named',
                codeSplitting: true,
                minify: false,
              },
              {
                format: 'cjs',
                exports: 'named',
                codeSplitting: true,
                minify: { mangle: false },
              },
            ],
      },
    },
  };
});
