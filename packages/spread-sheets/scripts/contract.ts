import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import ts from 'typescript';

// lib/generated/contract.txt is NOT committed: it is the public declaration contract of
// @mescius/spread-sheets (installed by `npm ci` as a devDependency of packages/compat),
// printed through the TypeScript AST printer with every comment removed. It is regenerated here
// before each build so the shipped .d.ts matches the official public API exactly.
const out = path.resolve('lib/generated/contract.txt');
const compatRequire = createRequire(path.resolve('../compat/package.json'));
let official: string;
try {
  official = path.join(
    path.dirname(compatRequire.resolve('@mescius/spread-sheets/package.json')),
    'dist/gc.spread.sheets.d.ts',
  );
} catch {
  official = path.resolve(
    '../compat/node_modules/@mescius/spread-sheets/dist/gc.spread.sheets.d.ts',
  );
}
if (!fs.existsSync(official)) {
  if (fs.existsSync(out)) process.exit(0);
  console.error(
    `contract: ${official} not found — run \`npm ci\` at the repository root first.`,
  );
  process.exit(1);
}
const source = ts.createSourceFile(
  official,
  fs.readFileSync(official, 'utf8'),
  ts.ScriptTarget.Latest,
  true,
);
const printer = ts.createPrinter({ removeComments: true });
const contract = printer.printFile(source).replace(/export\s*=\s*GC\s*;/g, '');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, contract);
