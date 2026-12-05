import type { ParserState } from './parser-state.ts';
import type { AstNode } from './ast.ts';
import { mergeRange } from './parser-merge-range.ts';

const BINARY_PRECEDENCE: Record<string, number> = {
  '=': 1,
  '<>': 1,
  '<': 1,
  '>': 1,
  '<=': 1,
  '>=': 1,
  '&': 2,
  '+': 3,
  '-': 3,
  '*': 4,
  '/': 4,
  '^': 5,
};
const COLON_PRECEDENCE = 9;
const INTERSECTION_PRECEDENCE = 8;
const UNION_PRECEDENCE = 0.5;

export function parseExpression(
  this: ParserState,
  minPrecedence: number,
  allowUnion: boolean,
): AstNode {
  let left = this.parsePrefix();
  for (;;) {
    const token = this.peek();
    let precedence = -1;
    let operator: string | undefined;
    switch (true) {
      case token.type === 'colon':
        precedence = COLON_PRECEDENCE;
        operator = ':';
        break;
      case Boolean(this.isIntersection()):
        precedence = INTERSECTION_PRECEDENCE;
        operator = ' ';
        break;
      case token.type === 'op' && BINARY_PRECEDENCE[token.text] !== undefined:
        precedence = BINARY_PRECEDENCE[token.text]!;
        operator = token.text;
        break;
      case Boolean(allowUnion && this.isArgumentSeparator(token)):
        precedence = UNION_PRECEDENCE;
        operator = 'union';
        break;
    }
    if (!operator || precedence < minPrecedence) break;
    if (operator !== ' ') this.next();
    if (operator === 'union') {
      const parts = [left];
      parts.push(this.parseExpression(UNION_PRECEDENCE + 0.1, false));
      while (this.isArgumentSeparator(this.peek())) {
        this.next();
        parts.push(this.parseExpression(UNION_PRECEDENCE + 0.1, false));
      }
      left = { kind: 'union', parts };
      continue;
    }
    // Exponentiation is left associative like Excel; all other binary
    // operators use their precedence + 1 for the right operand.
    const right = this.parseExpression(precedence + 1, allowUnion);
    if (operator === ':') left = mergeRange(left, right);
    else if (operator === ' ') left = { kind: 'intersect', left, right };
    else left = { kind: 'binary', op: operator, left, right };
  }
  return left;
}

export function isIntersection(this: ParserState): boolean {
  const token = this.peek();
  if (!token.wsBefore) return false;
  return (
    token.type === 'ref' ||
    token.type === 'ident' ||
    token.type === 'colrange' ||
    token.type === 'rowrange' ||
    token.type === 'structured' ||
    token.type === 'lparen'
  );
}

export function parsePrefix(this: ParserState): AstNode {
  const token = this.peek();
  if (token.type === 'op' && (token.text === '-' || token.text === '+')) {
    this.next();
    return {
      kind: 'unary',
      op: token.text,
      operand: this.parseExpression(INTERSECTION_PRECEDENCE, false),
    };
  }
  if (token.type === 'at') {
    this.next();
    return {
      kind: 'unary',
      op: '@',
      operand: this.parseExpression(INTERSECTION_PRECEDENCE, false),
    };
  }
  return this.parsePostfix();
}
