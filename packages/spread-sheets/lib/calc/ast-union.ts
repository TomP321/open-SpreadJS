import type {
  NumberNode,
  StringNode,
  BooleanNode,
  ErrorNode,
  MissingNode,
  NameNode,
} from './ast-literals.ts';
import type {
  RefNode,
  RangeNode,
  UnionNode,
  IntersectNode,
  SpillNode,
  StructuredNode,
} from './ast-references.ts';
import type {
  BinaryNode,
  UnaryNode,
  PercentNode,
  ParenNode,
  FunctionNode,
  ArrayNode,
  CallNode,
} from './ast-expressions.ts';

export type AstNode =
  | NumberNode
  | StringNode
  | BooleanNode
  | ErrorNode
  | MissingNode
  | NameNode
  | RefNode
  | RangeNode
  | UnionNode
  | IntersectNode
  | BinaryNode
  | UnaryNode
  | PercentNode
  | ParenNode
  | FunctionNode
  | ArrayNode
  | SpillNode
  | StructuredNode
  | CallNode;
