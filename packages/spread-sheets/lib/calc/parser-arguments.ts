import type { ParserState } from './parser-state.ts';
import type { AstNode } from './ast.ts';

export function parseArguments(this: ParserState): AstNode[] {
  this.expect('lparen');
  const args: AstNode[] = [];
  if (this.peek().type === 'rparen') {
    this.next();
    return args;
  }
  for (;;) {
    if (this.isArgumentSeparator(this.peek())) {
      args.push({ kind: 'missing' });
      this.next();
      continue;
    }
    if (this.peek().type === 'rparen') {
      args.push({ kind: 'missing' });
      this.next();
      break;
    }
    args.push(this.parseExpression(0, false));
    if (this.isArgumentSeparator(this.peek())) {
      this.next();
      if (this.peek().type === 'rparen') {
        args.push({ kind: 'missing' });
        this.next();
        break;
      }
      continue;
    }
    this.expect('rparen');
    break;
  }
  return args;
}
