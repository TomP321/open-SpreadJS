import type { LanguagePackage } from './language-packages.ts';
import type { Token, TokenType } from './lexer.ts';
import type { ArrayNode, AstNode, RefNode } from './ast.ts';

/** Internal parser view for grammar helpers; shares the original token cursor. */
export interface ParserState {
  readonly text: string;
  readonly language: LanguagePackage | undefined;
  readonly r1c1: boolean;
  peek(offset?: number): Token;
  next(): Token;
  expect(type: TokenType): Token;
  isArgumentSeparator(token: Token): boolean;
  isArrayRowSeparator(token: Token): boolean;
  booleanLiteral(text: string): boolean | undefined;
  parseExpression(minPrecedence: number, allowUnion: boolean): AstNode;
  isIntersection(): boolean;
  parsePrefix(): AstNode;
  parsePostfix(): AstNode;
  parsePrimary(): AstNode;
  parseArguments(): AstNode[];
  parseArrayConstant(): ArrayNode;
  parseArrayElement(): AstNode;
  refNode(token: Token): RefNode;
}
