import fs from 'node:fs';
import ts from 'typescript';

// Only docs written on our implementation declarations may enter the contract.
const modelClassSources = {
  Workbook: 'workbook.ts',
  Worksheet: 'worksheet.ts',
  CellRange: 'range.ts',
  Style: 'primitive-style.ts',
  Range: 'primitive-range.ts',
  LineBorder: 'primitive-border.ts',
  Point: 'primitive-geometry.ts',
  Rect: 'primitive-geometry.ts',
  NameInfo: 'primitive-name-info.ts',
};

export function modelContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [name, file] of Object.entries(modelClassSources)) {
    docs.set(`GC.Spread.Sheets.${name}`, originalDeclarationDoc(name, file));
  }
  return docs;
}

/** Extract our declaration comment, including class-like values implemented as constructors or tables. */
export function originalDeclarationDoc(name: string, file: string): string {
  const source = ts.createSourceFile(file, fs.readFileSync(new URL(`../lib/${file}`, import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true);
  const declaration = source.statements.find(node => {
    if (ts.isClassDeclaration(node)) return node.name?.text === name;
    return ts.isVariableStatement(node)
      && node.declarationList.declarations.some(variable => ts.isIdentifier(variable.name) && variable.name.text === name);
  });
  const comment = declaration && ts.getJSDocCommentsAndTags(declaration).find(ts.isJSDoc);
  if (!comment) throw new Error(`Missing original class documentation: ${name}`);
  return comment.getText(source);
}

/** Insert class documentation by qualified name into the already comment-free contract. */
export function annotateContract(contract: string, docs: ReadonlyMap<string, string>): string {
  const source = ts.createSourceFile('contract.d.ts', contract, ts.ScriptTarget.Latest, true);
  const insertions: { position: number; text: string }[] = [];

  function visit(node: ts.Node, namespace: string): void {
    if (ts.isModuleDeclaration(node)) {
      if (node.body) visit(node.body, namespace + node.name.text + '.');
      return;
    }
    if (ts.isClassDeclaration(node) && node.name) {
      const comment = docs.get(namespace + node.name.text);
      if (comment) {
        const position = node.getStart(source);
        const lineStart = contract.lastIndexOf('\n', position - 1) + 1;
        const indent = contract.slice(lineStart, position).match(/^\s*/)?.[0] ?? '';
        insertions.push({ position, text: comment.replaceAll('\n', '\n' + indent) + '\n' + indent });
      }
      return;
    }
    ts.forEachChild(node, child => visit(child, namespace));
  }

  visit(source, '');
  // Work backwards so the original declaration offsets remain valid.
  for (const { position, text } of insertions.sort((a, b) => b.position - a.position)) {
    contract = contract.slice(0, position) + text + contract.slice(position);
  }
  return contract;
}
