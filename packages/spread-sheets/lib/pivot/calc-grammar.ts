import type { Node } from './calc-model.ts';
import { parsePrimary } from './calc-primary.ts';
export class Parser {
  private pos = 0;
  constructor(private tokens: string[]) {}
  private peek(): string | undefined {
    return this.tokens[this.pos];
  }
  private next(): string {
    return this.tokens[this.pos++]!;
  }

  parse(): Node {
    const node = this.expression();
    return node;
  }

  private expression(): Node {
    let left = this.comparison();
    while (this.peek() === '<>') {
      this.next();
      left = { kind: 'binary', op: '<>', left, right: this.comparison() };
    }
    return left;
  }

  private comparison(): Node {
    let left = this.concat();
    for (;;) {
      const op = this.peek();
      if (op === '=' || op === '<' || op === '>') {
        this.next();
        left = { kind: 'binary', op, left, right: this.concat() };
      } else break;
    }
    return left;
  }

  private concat(): Node {
    let left = this.additive();
    while (this.peek() === '&') {
      this.next();
      left = { kind: 'binary', op: '&', left, right: this.additive() };
    }
    return left;
  }

  private additive(): Node {
    let left = this.multiplicative();
    for (;;) {
      const op = this.peek();
      if (op === '+' || op === '-') {
        this.next();
        left = { kind: 'binary', op, left, right: this.multiplicative() };
      } else break;
    }
    return left;
  }

  private multiplicative(): Node {
    let left = this.power();
    for (;;) {
      const op = this.peek();
      if (op === '*' || op === '/') {
        this.next();
        left = { kind: 'binary', op, left, right: this.power() };
      } else break;
    }
    return left;
  }

  private power(): Node {
    const left = this.unary();
    if (this.peek() === '^') {
      this.next();
      return { kind: 'binary', op: '^', left, right: this.power() };
    }
    return left;
  }

  private unary(): Node {
    if (this.peek() === '-') {
      this.next();
      return { kind: 'unary', op: '-', operand: this.unary() };
    }
    if (this.peek() === '+') {
      this.next();
      return this.unary();
    }
    return this.postfix();
  }

  private postfix(): Node {
    let node = this.primary();
    // trailing percent (Excel style): 50% = 0.5
    while (this.peek() === '%') {
      this.next();
      node = {
        kind: 'binary',
        op: '/',
        left: node,
        right: { kind: 'num', value: 100 },
      };
    }
    return node;
  }

  private primary(): Node {
    // The parser's private cursor methods satisfy the extracted primary grammar's internal view.
    return parsePrimary.call(
      this as unknown as ThisParameterType<typeof parsePrimary>,
    );
  }

  private nextIf(token: string): boolean {
    if (this.peek() === token) {
      this.next();
      return true;
    }
    return false;
  }
}
