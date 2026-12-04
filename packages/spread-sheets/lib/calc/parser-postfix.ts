import type { ParserState } from './parser-state.ts';
import type { AstNode } from './ast.ts';

export function parsePostfix(this: ParserState): AstNode {
  let node = this.parsePrimary();
  for (;;) {
    const token = this.peek();
    switch (token.type) {
      case 'percent':
        this.next();
        node = { kind: 'percent', operand: node };
        break;
      case 'spill':
        this.next();
        node = { kind: 'spill', ref: node };
        break;
      case 'lparen':
        if (token.wsBefore) return node;
        node = { kind: 'call', callee: node, args: this.parseArguments() };
        break;
      default:
        return node;
    }
  }
}
