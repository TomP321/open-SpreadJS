import ts from 'typescript';
import type { Member } from './inventory.ts';

export function memberKind(
  member: ts.ClassElement | ts.TypeElement,
  isConstructor: boolean,
  isStatic: boolean | undefined,
): Member['kind'] {
  if (isConstructor) return 'ctor';
  if (isStatic) return 'static';
  if (ts.isMethodDeclaration(member) || ts.isMethodSignature(member))
    return 'method';
  if (ts.isCallSignatureDeclaration(member)) return 'call';
  if (ts.isIndexSignatureDeclaration(member)) return 'index';
  return 'property';
}

export function emptyContainer(node: ts.Node) {
  if (ts.isClassDeclaration(node))
    return ts.factory.updateClassDeclaration(
      node,
      node.modifiers,
      node.name,
      node.typeParameters,
      node.heritageClauses,
      [],
    );
  if (ts.isInterfaceDeclaration(node))
    return ts.factory.updateInterfaceDeclaration(
      node,
      node.modifiers,
      node.name,
      node.typeParameters,
      node.heritageClauses,
      [],
    );
  return undefined;
}

export function containerSignature(
  container: ts.Node | undefined,
  node: ts.Node,
  print: (node: ts.Node) => string,
): string {
  return container
    ? print(container).replace(/\s*\{\s*\}\s*$/, '')
    : print(node);
}
