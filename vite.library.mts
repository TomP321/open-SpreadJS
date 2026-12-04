import { defineConfig, type UserConfig } from 'vite';
import dts from 'vite-plugin-dts';

interface LibraryOptions {
  entry: string;
  name: string;
  esmFile: string;
  external: (string | RegExp)[];
  browserEntry: string;
  browserFile: string;
  browserName: string;
  browserFooter?: string;
  browserAliases?: Record<string, string>;
  browserDebugFile?: string;
  browserExternal?: string[];
  bundledReact?: boolean;
}

export function libraryConfig(options: LibraryOptions) {
  return defineConfig(({ mode }): UserConfig => {
    const browser = mode === 'script-tag' || mode === 'script-tag-debug';
    return {
      plugins: browser ? [] : [
        dts({
          entryRoot: 'lib',
          compilerOptions: { paths: {} },
          include: ['lib'],
          bundleTypes: true,
          outDirs: [
            'dist',
            { dir: 'dist', moduleFormat: 'cjs' },
          ],
        }),
      ],
      // Preserve the Designer's existing bundled React mode until STD-04.
      define: options.bundledReact ? {
        'process.env.NODE_ENV': JSON.stringify(browser ? 'production' : 'development'),
      } : undefined,
      resolve: { alias: browser ? options.browserAliases : undefined },
      build: {
        target: 'es2022',
        // Clean only on the first pass; subsequent formats share dist.
        emptyOutDir: !browser,
        minify: mode !== 'script-tag-debug',
        lib: browser ? {
          entry: options.browserEntry,
          formats: ['iife'],
          name: options.browserName,
          fileName: () => mode === 'script-tag-debug' && options.browserDebugFile
            ? options.browserDebugFile : options.browserFile,
        } : {
          entry: options.entry,
          fileName: format => format === 'es' ? options.esmFile : `${options.name}.cjs`,
        },
        rolldownOptions: {
          external: browser ? options.browserExternal ?? [] : options.external,
          // Preserve ESM for downstream Rollup; compress CJS without mangling API names.
          output: browser ? { exports: 'named', footer: options.browserFooter } : [
            { format: 'es', exports: 'named', minify: false },
            { format: 'cjs', exports: 'named', minify: { mangle: false } },
          ],
        },
      },
    };
  });
}
