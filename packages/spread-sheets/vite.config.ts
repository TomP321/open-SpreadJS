import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

const name = 'gc.spread.sheets';

export default defineConfig(({ mode }) => {
  const browser = mode === 'script-tag';
  const internals = mode === 'internals';
  return {
    plugins: internals ? [dts({
      entryRoot: 'lib',
      include: [
        'lib/internals.ts',
        'lib/features/shape-geometry.ts',
        'lib/calc/function-catalog.ts',
        'lib/calc/language-packages.ts',
      ],
      bundleTypes: true,
      outDirs: ['dist', { dir: 'dist', moduleFormat: 'cjs' }],
    })] : [],
    build: {
      target: 'es2022',
      // Clean only on the first pass; subsequent formats share dist.
      emptyOutDir: internals,
      minify: true,
      lib: browser ? {
        entry: 'lib/browser.ts',
        formats: ['iife'],
        name: 'OpenSheets',
        fileName: () => `${name}.all.min.js`,
      } : {
        entry: internals ? 'lib/internals.ts' : 'lib/main.ts',
        formats: ['es', 'cjs'],
        fileName: format => internals
          ? `${name}.internals.${format === 'es' ? 'js' : 'cjs'}`
          : `${name}.${format === 'es' ? 'esm.js' : 'cjs'}`,
      },
      rolldownOptions: {
        external: browser ? [] : [/^@noble\/hashes(?:\/|$)/, 'ssf'],
        output: {
          exports: 'named',
          codeSplitting: !browser,
          // Keep the module API's function/class names stable.
          ...(browser ? {} : { minify: { mangle: false } }),
        },
      },
    },
  };
});
