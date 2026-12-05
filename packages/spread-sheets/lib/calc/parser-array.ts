import type { ParserState } from './parser-state.ts';
import type { ArrayNode, AstNode } from './ast.ts';
import { FormulaParseError } from './errors.ts';

export function parseArrayConstant(this: ParserState): ArrayNode {
  this.expect('lbrace');
  const rows: AstNode[][] = [];
  let row: AstNode[] = [];
  for (;;) {
    row.push(this.parseArrayElement());
    const token = this.peek();
    if (this.isArgumentSeparator(token)) {
      this.next();
      continue;
    }
    if (this.isArrayRowSeparator(token)) {
      this.next();
      rows.push(row);
      row = [];
      continue;
    }
    if (token.type === 'rbrace') {
      this.next();
      rows.push(row);
      break;
    }
    throw new FormulaParseError(
      'Invalid array constant',
      token.start,
      this.text,
    );
  }
  return { kind: 'array', rows };
}

export function parseArrayElement(this: ParserState): AstNode {
  let sign = 1;
  while (
    this.peek().type === 'op' &&
    (this.peek().text === '-' || this.peek().text === '+')
  ) {
    if (this.next().text === '-') sign = -sign;
  }
  const token = this.peek();
  if (token.type === 'number') {
    this.next();
    // The lexer supplies a numeric payload for number tokens; Token.value is intentionally unknown.
    return {
      kind: 'number',
      value: sign * (token.value as number),
      raw: (sign < 0 ? '-' : '') + token.text,
    };
  }
  if (token.type === 'string') {
    this.next();
    // String tokens carry the decoded literal from the lexer.
    return { kind: 'string', value: token.value as string };
  }
  if (token.type === 'error') {
    this.next();
    // Error tokens carry the error literal from the lexer.
    return { kind: 'error', value: token.value as string };
  }
  const boolean = this.booleanLiteral(token.text);
  if (token.type === 'ident' && boolean !== undefined) {
    this.next();
    return { kind: 'boolean', value: boolean };
  }
  throw new FormulaParseError('Invalid array element', token.start, this.text);
}
