import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, expectTypeOf, it } from 'vitest';
import type { ThemeConfig } from 'antd';
import type { Designer, DesignerConfigProviderTheme } from '../lib/main.ts';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const barrel = resolve(packageRoot, 'lib/main.ts');

it('accepts the consumer Ant Design ThemeConfig structurally', () => {
  expectTypeOf<ThemeConfig>().toExtend<DesignerConfigProviderTheme>();
  expectTypeOf<
    Parameters<Designer['setConfigProviderTheme']>[0]
  >().toEqualTypeOf<DesignerConfigProviderTheme | undefined>();
});

it('keeps UI peer types out of the public barrel declaration graph', () => {
  const config = ts.readConfigFile(
    resolve(packageRoot, 'tsconfig.json'),
    ts.sys.readFile,
  );
  const { options } = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    packageRoot,
  );
  const program = ts.createProgram([barrel], {
    ...options,
    noEmit: false,
    declaration: true,
    emitDeclarationOnly: true,
  });
  const visited = new Set<string>();
  const pending = [barrel];
  const forbiddenImports: string[] = [];

  // Emit the declarations of reachable source modules in memory. Runtime-only
  // imports disappear, while even inferred public types retain their imports.
  while (pending.length) {
    const file = pending.pop()!;
    if (visited.has(file)) continue;
    visited.add(file);
    const source = program.getSourceFile(file);
    expect(source, file).toBeDefined();
    let declaration = '';
    program.emit(
      source,
      (_, contents) => {
        declaration = contents;
      },
      undefined,
      true,
    );
    expect(declaration, file).not.toBe('');
    for (const { fileName } of ts.preProcessFile(declaration, true, false)
      .importedFiles) {
      if (/^(?:antd|dayjs|@rc-component)(?:\/|$)/.test(fileName)) {
        forbiddenImports.push(`${file}: ${fileName}`);
      }
      if (fileName.startsWith('.')) {
        pending.push(resolve(dirname(file), fileName));
      }
    }
  }

  expect(forbiddenImports).toEqual([]);
}, 60_000);
