import type { Node } from './calc-model.ts';
interface PrimaryParser {
  peek(): string | undefined;
  next(): string;
  expression(): Node;
  nextIf(token: string): boolean;
}
export function parsePrimary(this: PrimaryParser): Node {
  const token = this.peek();
  if (token === undefined) return { kind: 'num', value: 0 };
  if (token === '(') {
    this.next();
    const inner = this.expression();
    if (this.peek() === ')') this.next();
    return inner;
  }
  if (/^\d/.test(token)) {
    this.next();
    return { kind: 'num', value: Number(token) };
  }
  if (token.startsWith('"')) {
    this.next();
    return { kind: 'str', value: token.slice(1, -1) };
  }
  const upper = token.toUpperCase();
  if (upper === 'TRUE' || upper === 'FALSE') {
    this.next();
    return { kind: 'bool', value: upper === 'TRUE' };
  }
  this.next();
  if (this.peek() === '(') {
    this.next();
    const args: Node[] = [];
    if (this.peek() !== ')') {
      do {
        args.push(this.expression());
      } while (this.nextIf(','));
    }
    this.nextIf(')');
    return { kind: 'call', name: token.trim(), args };
  }
  if (this.peek()?.startsWith('[')) {
    const bracket = this.next().slice(1, -1);
    return { kind: 'item', field: token.trim(), item: bracket };
  }
  return { kind: 'name', value: token.trim() };
}
