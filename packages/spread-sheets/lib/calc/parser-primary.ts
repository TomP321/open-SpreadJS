import type { ParserState } from './parser-state.ts';
import type { AstNode } from './ast.ts';
import { FormulaParseError } from './errors.ts';

export function parsePrimary(this: ParserState): AstNode {
  const token = this.peek();
  switch (token.type) {
    case 'number':
      this.next();
      return { kind: 'number', value: token.value as number, raw: token.text };
    case 'string':
      this.next();
      return { kind: 'string', value: token.value as string };
    case 'error':
      this.next();
      return { kind: 'error', value: token.value as string };
    case 'ref':
    case 'colrange':
    case 'rowrange': {
      this.next();
      const node = this.refNode(token);
      return node;
    }
    case 'sheet': {
      this.next();
      const sheet = (token.value as { name: string }).name;
      const next = this.peek();
      if (next.type === 'ref' || next.type === 'colrange' || next.type === 'rowrange') {
        this.next();
        const node = this.refNode(next);
        if (node.kind === 'ref') node.sheet = sheet;
        return node;
      }
      if (next.type === 'ident' || next.type === 'structured') {
        this.next();
        if (next.type === 'structured') {
          const info = next.value as { table: string; spec: string };
          return { kind: 'structured', table: `${sheet}!${info.table}`, spec: info.spec };
        }
        return { kind: 'name', name: next.text, sheet };
      }
      throw new FormulaParseError('Expected reference after sheet name', next.start, this.text);
    }
    case 'ident': {
      this.next();
      const name = token.text;
      if (this.peek().type === 'lparen') {
        // Localized names resolve to the canonical English name; unknown names stay verbatim
        // (displayed unchanged, #NAME? at evaluation), like the official engine.
        const canonical = this.language?.functionToEnglish(name) ?? name.toUpperCase();
        return { kind: 'function', name: canonical, args: this.parseArguments() };
      }
      const boolean = !this.r1c1 ? this.booleanLiteral(name) : undefined;
      if (boolean !== undefined) return { kind: 'boolean', value: boolean };
      return { kind: 'name', name };
    }
    case 'structured': {
      this.next();
      const info = token.value as { table: string; spec: string };
      return { kind: 'structured', table: info.table, spec: info.spec };
    }
    case 'external': {
      // `[Book1.xlsx]Sheet1!A1:B2` - a reference into another workbook. The
      // sheet of that workbook is always part of the reference, so a bracketed
      // name that looks like a file but is not followed by `Sheet!` is a
      // structured column reference instead (`[Sales.Qty]` in a data view).
      const info = token.value as { file: string; path: string; spec: string };
      this.next();
      const following = this.peek();
      if (following.type !== 'sheet') return { kind: 'structured', table: '', spec: info.spec };
      this.next();
      const sheet = (following.value as { name: string }).name;
      const reference = this.peek();
      if (reference.type !== 'ref' && reference.type !== 'colrange' && reference.type !== 'rowrange')
        throw new FormulaParseError('Expected reference after external workbook', reference.start, this.text);
      this.next();
      const node = this.refNode(reference);
      node.external = { name: info.file, path: info.path, sheet };
      return node;
    }
    case 'lparen': {
      this.next();
      const inner = this.parseExpression(0, true);
      this.expect('rparen');
      return { kind: 'paren', inner };
    }
    case 'lbrace':
      return this.parseArrayConstant();
    default:
      throw new FormulaParseError(`Unexpected token ${token.text}`, token.start, this.text);
  }
}
