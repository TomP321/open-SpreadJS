import type { ParserState } from './parser-state.ts';
import type { AstNode } from './ast.ts';

export function parsePostfix(this: ParserState): AstNode {
  let node = this.parsePrimary();
  for (;;) {
    const token = this.peek();
    if (token.type === 'percent') {
      this.next();
      node = { kind: 'percent', operand: node };
    } else if (token.type === 'spill') {
      this.next();
      node = { kind: 'spill', ref: node };
    } else if (token.type === 'lparen' && !token.wsBefore) {
      node = { kind: 'call', callee: node, args: this.parseArguments() };
    } else break;
  }
  return node;
}
