import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import ts from 'typescript';
import { repoRoot, officialDeclaration, writeInventory } from './inventory.ts';

const inventory = writeInventory();
const generated = path.join(repoRoot, 'packages/spread-sheets/lib/generated');
fs.mkdirSync(generated, { recursive: true });
const enums = inventory.entries.filter((e) => e.kind === 'enum');
const lines = [
  '// Generated from public API enum facts; no vendor implementation or comments.',
  'export namespace GC {',
];
for (const entry of enums) {
  const parts = entry.path.split('.').slice(1);
  const name = parts.pop()!;
  lines.push(
    ...parts.map((p) => `export namespace ${p} {`),
    `export enum ${name} {`,
  );
  for (const [key, value] of Object.entries(entry.values!))
    lines.push(`${JSON.stringify(key)} = ${JSON.stringify(value)},`);
  lines.push('}', ...parts.map(() => '}'));
}
lines.push('}');
fs.writeFileSync(path.join(generated, 'enums.ts'), lines.join('\n') + '\n');
// The declaration contract is reproduced through the AST printer, stripping all comments.
// It describes unsupported APIs as well; runtime fallbacks explicitly throw NotImplemented.
const source = ts.createSourceFile(
  officialDeclaration,
  fs.readFileSync(officialDeclaration, 'utf8'),
  ts.ScriptTarget.Latest,
  true,
);
const printer = ts.createPrinter({ removeComments: true });
const contract = printer.printFile(source).replace(/export\s*=\s*GC\s*;/g, '');
fs.writeFileSync(path.join(generated, 'contract.txt'), contract);
const runtime = inventory.entries
  .filter((e) =>
    ['namespace', 'class', 'function', 'variable'].includes(e.kind),
  )
  .map((e) => ({
    path: e.path,
    kind: e.kind,
    members: e.members
      .filter((m) => m.kind !== 'ctor')
      .map((m) => ({
        name: m.name,
        kind: m.kind,
        declarationKind: m.declarationKind,
      })),
  }));
fs.writeFileSync(
  path.join(generated, 'stubs.json'),
  JSON.stringify(runtime, null, 2) + '\n',
);
fs.writeFileSync(
  path.join(repoRoot, 'packages/compat/test/enum-facts.json'),
  JSON.stringify(
    enums.map((e) => ({ path: e.path, values: e.values })),
    null,
    2,
  ) + '\n',
);
console.log(
  `Generated ${enums.length} enums, declaration contract, and explicit API fallbacks.`,
);

const reactFile = path.join(
  path.dirname(
    createRequire(import.meta.url).resolve(
      '@mescius/spread-sheets-react/package.json',
    ),
  ),
  'dist/gc.spread.sheets.react.d.ts',
);
const reactSource = ts.createSourceFile(
  reactFile,
  fs.readFileSync(reactFile, 'utf8'),
  ts.ScriptTarget.Latest,
  true,
);
const reactPropDocs: Record<string, string> = {
  SpreadSheetsProp:
    '/**\n * Stili dell’host del workbook, opzioni, callback di inizializzazione e gestori degli eventi del modello.\n * Usa workbookInitialized per accedere al workbook dopo la configurazione dei fogli.\n */',
  WorksheetProp:
    '/**\n * Dimensioni dichiarative del foglio, opzioni, dati associati e marker Column annidati.\n * Il numero di righe e colonne rappresenta una dimensione, non un indice finale.\n */',
  ColumnProp:
    '/**\n * Proprietà di un marker Column posizionale: larghezza in pixel,\n * formattazione, testo dell’intestazione e nome facoltativo del campo dell’origine dati.\n */',
  IEventTypeObj:
    '/**\n * Primo argomento delle callback degli eventi del workbook; type è il nome dell’evento del modello.\n * Il secondo argomento contiene i dettagli specifici dell’evento.\n */',
};
const reactInterfaces = reactSource.statements
  .filter(ts.isInterfaceDeclaration)
  .map((node) =>
    [
      reactPropDocs[node.name.text],
      printer.printNode(ts.EmitHint.Unspecified, node, reactSource),
    ]
      .filter(Boolean)
      .join('\n'),
  )
  .join('\n');
fs.writeFileSync(
  path.join(repoRoot, 'packages/spread-sheets-react/lib/props.ts'),
  '// Firme pubbliche delle prop generate senza commenti del fornitore.\nimport type * as React from "react";\nimport type { GC } from "@sheetsmith/spread-sheets";\n' +
    reactInterfaces +
    '\n',
);
