/**
 * Formula tokenizer, parser and canonical text renderer.
 *
 * The grammar follows Excel precedence: reference operators bind tightest,
 * followed by negation, percent, exponentiation, multiplication, addition,
 * concatenation and comparisons. `-2^2` therefore parses as `(-2)^2`.
 */
import {} from './values.ts';

export { Lexer, columnIndex, columnLabel, formatSheetName } from './lexer.ts';
export type { LexOptions, Token, TokenType } from './lexer.ts';
export { FormulaParseError } from './errors.ts';
export type {
  ArrayNode,
  AstNode,
  BinaryNode,
  BooleanNode,
  CallNode,
  ErrorNode,
  FunctionNode,
  IntersectNode,
  MissingNode,
  NameNode,
  NumberNode,
  ParenNode,
  PercentNode,
  RangeNode,
  RefNode,
  SpillNode,
  StringNode,
  StructuredNode,
  UnaryNode,
  UnionNode,
} from './ast.ts';
export { Parser, parseFormula } from './parser-grammar.ts';
export {
  normalizeFormulaText,
  localizeFormulaText,
} from './parser-localization.ts';
export { astToText } from './parser-render.ts';
export { collectRefs, containsFunction } from './parser-traversal.ts';
export { translateRefs } from './parser-translate-refs.ts';
export { adjustRefsForStructure } from './parser-adjust-refs.ts';
export { moveRefsForRange } from './parser-move-refs.ts';
export { qualifyFormulaRefs } from './parser-qualify-refs.ts';
