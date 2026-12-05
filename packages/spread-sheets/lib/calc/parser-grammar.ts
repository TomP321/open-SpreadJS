import { Lexer, type LexOptions, type Token, type TokenType } from './lexer.ts';
import { FormulaParseError } from './errors.ts';
import type { LanguagePackage } from './language-packages.ts';
import type { ArrayNode, AstNode, RefNode } from './ast.ts';
import {
  parseExpression,
  isIntersection,
  parsePrefix,
} from './parser-expression.ts';
import { parsePostfix } from './parser-postfix.ts';
import { parsePrimary } from './parser-primary.ts';
import { parseArguments } from './parser-arguments.ts';
import { parseArrayConstant, parseArrayElement } from './parser-array.ts';
import { refNode } from './parser-ref-node.ts';

export class Parser {
  private tokens: Token[];
  private index = 0;
  private readonly text: string;
  private readonly r1c1: boolean;
  private readonly language: LanguagePackage | undefined;
  constructor(text: string, options: LexOptions = {}) {
    this.text = text;
    this.r1c1 = Boolean(options.r1c1);
    this.language = options.language;
    this.tokens = new Lexer(text, options).tokenize();
  }
  /** ',' always separates; with an active package ';' separates too (its list separator). */
  private isArgumentSeparator(token: Token): boolean {
    if (token.type === 'comma') return true;
    return this.language !== undefined && token.type === 'semicolon';
  }
  /** Token type that closes one array-constant row (English ';', ';' cultures '\'). */
  private isArrayRowSeparator(token: Token): boolean {
    return this.language && this.language.arrayGroupSeparator === '\\'
      ? token.type === 'backslash'
      : token.type === 'semicolon';
  }
  /** TRUE/FALSE always; the package literals (VERO/FALSO) additionally. */
  private booleanLiteral(text: string): boolean | undefined {
    if (/^TRUE$/i.test(text)) return true;
    if (/^FALSE$/i.test(text)) return false;
    if (this.language) {
      if (text.toUpperCase() === this.language.trueValue.toUpperCase())
        return true;
      if (text.toUpperCase() === this.language.falseValue.toUpperCase())
        return false;
    }
    return undefined;
  }
  parseFormula(): AstNode {
    const node = this.parseExpression(0, true);
    if (this.peek().type !== 'end')
      throw new FormulaParseError(
        `Unexpected token ${this.peek().text}`,
        this.peek().start,
        this.text,
      );
    return node;
  }
  private peek(offset = 0): Token {
    return (
      this.tokens[this.index + offset] ?? this.tokens[this.tokens.length - 1]!
    );
  }
  private next(): Token {
    return this.tokens[this.index++]!;
  }
  private expect(type: TokenType): Token {
    const token = this.peek();
    if (token.type !== type)
      throw new FormulaParseError(`Expected ${type}`, token.start, this.text);
    return this.next();
  }
  declare private parseExpression: (
    minPrecedence: number,
    allowUnion: boolean,
  ) => AstNode;
  declare private isIntersection: () => boolean;
  declare private parsePrefix: () => AstNode;
  declare private parsePostfix: () => AstNode;
  declare private parsePrimary: () => AstNode;
  declare private parseArguments: () => AstNode[];
  declare private parseArrayConstant: () => ArrayNode;
  declare private parseArrayElement: () => AstNode;
  declare private refNode: (token: Token) => RefNode;
}

// Install the extracted private methods once, preserving the class method
// descriptors and avoiding per-instance allocations or extra calls in the hot path.
Object.defineProperties(Parser.prototype, {
  parseExpression: {
    value: parseExpression,
    writable: true,
    configurable: true,
  },
  isIntersection: { value: isIntersection, writable: true, configurable: true },
  parsePrefix: { value: parsePrefix, writable: true, configurable: true },
  parsePostfix: { value: parsePostfix, writable: true, configurable: true },
  parsePrimary: { value: parsePrimary, writable: true, configurable: true },
  parseArguments: { value: parseArguments, writable: true, configurable: true },
  parseArrayConstant: {
    value: parseArrayConstant,
    writable: true,
    configurable: true,
  },
  parseArrayElement: {
    value: parseArrayElement,
    writable: true,
    configurable: true,
  },
  refNode: { value: refNode, writable: true, configurable: true },
});

/** Parses a formula (with or without a leading '='). */
export function parseFormula(
  formula: string,
  options: LexOptions = {},
): AstNode {
  const text = formula.startsWith('=') ? formula.slice(1) : formula;
  return new Parser(text, options).parseFormula();
}
