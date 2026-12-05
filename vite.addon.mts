import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export function addonConfig(name: string) {
  return defineConfig(({ mode }) => {
    const browser = mode === 'script-tag';
    return {
      plugins: browser
        ? []
        : [
            dts({
              entryRoot: 'lib',
              include: ['lib/main.ts'],
              clearPureImport: false,
              beforeWriteFile(filePath, content) {
                return {
                  filePath: filePath.replace(/main\.d\.ts$/, `${name}.d.ts`),
                  // Preserve the existing side-effect declaration for the peer.
                  content: "import '@mescius/spread-sheets';\n" + content,
                };
              },
            }),
          ],
      build: {
        target: 'es2022',
        // Clean only on the first pass; subsequent formats share dist.
        emptyOutDir: !browser,
        minify: true,
        lib: browser
          ? {
              entry: 'lib/browser.ts',
              formats: ['iife'],
              name: 'SheetsmithAddon',
              fileName: () => `${name}.umd.js`,
            }
          : {
              entry: 'lib/main.ts',
              fileName: (format) =>
                format === 'es' ? `${name}.esm.js` : `${name}.cjs`,
            },
        rolldownOptions: {
          external: ['@mescius/spread-sheets'],
          // Keep ESM unminified for downstream Rollup consumers.
          output: browser
            ? { minify: true }
            : [
                { format: 'es', minify: false },
                { format: 'cjs', minify: { mangle: false } },
              ],
        },
      },
    };
  });
}
