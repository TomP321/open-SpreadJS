import type { AstNode } from './ast-union.ts';

export interface BinaryNode {
  kind: 'binary';
  op: string;
  left: AstNode;
  right: AstNode;
}

export interface UnaryNode {
  kind: 'unary';
  op: '-' | '+' | '@';
  operand: AstNode;
}

export interface PercentNode {
  kind: 'percent';
  operand: AstNode;
}

export interface ParenNode {
  kind: 'paren';
  inner: AstNode;
}

export interface FunctionNode {
  kind: 'function';
  name: string;
  args: AstNode[];
  /** Reusable argument list cache (engine internal). */
  _args?: unknown;
}

export interface ArrayNode {
  kind: 'array';
  rows: AstNode[][];
}

export interface CallNode {
  kind: 'call';
  callee: AstNode;
  args: AstNode[];
  _args?: unknown;
}
