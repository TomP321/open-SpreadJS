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

/** Estrae i JSDoc dalle nostre dichiarazioni, inclusi gli enum generati annidati e i costruttori creati da factory. */
export function originalDeclarationDoc(name: string, file: string): string {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(new URL(`../lib/${file}`, import.meta.url), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const parts = name.split('.');
  const declarationName = parts.pop();
  function matchesNamespace(node: ts.Node): boolean {
    if (parts.length === 0) return true;
    const ancestors: string[] = [];
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (ts.isModuleDeclaration(parent)) ancestors.unshift(parent.name.text);
    }
    return ancestors.join('.') === parts.join('.');
  }
  function findDeclaration(node: ts.Node): ts.Node | undefined {
    if (
      ts.isClassDeclaration(node) ||
      ts.isFunctionDeclaration(node) ||
      ts.isEnumDeclaration(node)
    ) {
      if (node.name?.text === declarationName && matchesNamespace(node))
        return node;
    }
    if (
      ts.isVariableStatement(node) &&
      node.declarationList.declarations.some(
        (variable) =>
          ts.isIdentifier(variable.name) &&
          variable.name.text === declarationName,
      ) &&
      matchesNamespace(node)
    ) {
      return node;
    }
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === declarationName &&
      matchesNamespace(node) &&
      (ts.isArrowFunction(node.initializer) ||
        ts.isCallExpression(node.initializer))
    ) {
      return node;
    }
    return ts.forEachChild(node, findDeclaration);
  }
  const declaration = findDeclaration(source);
  const comment =
    declaration && ts.getJSDocCommentsAndTags(declaration).find(ts.isJSDoc);
  if (!comment)
    throw new Error(`Missing original declaration documentation: ${name}`);
  return comment.getText(source);
}

/** Inserisce i JSDoc delle dichiarazioni per nome qualificato nel contratto già privo di commenti. */
export function annotateContract(
  contract: string,
  docs: ReadonlyMap<string, string>,
): string {
  const source = ts.createSourceFile(
    'contract.d.ts',
    contract,
    ts.ScriptTarget.Latest,
    true,
  );
  const insertions: { position: number; text: string }[] = [];

  function visit(node: ts.Node, namespace: string): void {
    if (ts.isModuleDeclaration(node)) {
      if (node.body) visit(node.body, namespace + node.name.text + '.');
      return;
    }
    if (
      (ts.isClassDeclaration(node) ||
        ts.isEnumDeclaration(node) ||
        ts.isFunctionDeclaration(node)) &&
      node.name
    ) {
      const comment = docs.get(namespace + node.name.text);
      if (comment) {
        const position = node.getStart(source);
        const lineStart = contract.lastIndexOf('\n', position - 1) + 1;
        const indent =
          contract.slice(lineStart, position).match(/^\s*/)?.[0] ?? '';
        insertions.push({
          position,
          text: comment.replaceAll('\n', '\n' + indent) + '\n' + indent,
        });
      }
      return;
    }
    ts.forEachChild(node, (child) => visit(child, namespace));
  }

  visit(source, '');
  // Work backwards so the original declaration offsets remain valid.
  for (const { position, text } of insertions.sort(
    (a, b) => b.position - a.position,
  )) {
    contract = contract.slice(0, position) + text + contract.slice(position);
  }
  return contract;
}
