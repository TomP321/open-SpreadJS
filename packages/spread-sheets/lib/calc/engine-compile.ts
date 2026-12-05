import type { Worksheet } from '../model.ts';
import { AstNode, astToText, parseFormula } from './parser.ts';
import {
  getActiveCalcLanguagePackage,
  type LanguagePackage,
} from './language-packages.ts';
import { validate } from './engine-structured.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineCompileMethods {
  /**
   * Parses/validates a formula and returns its canonical text. This is the USER-input seam
   * (`sheet.setFormula` and friends): with an active calc language package the text may be
   * localized (`=SOMMA(A1;1,5)`); the stored text stays invariant English.
   */
  parseFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    formula: string,
  ): string;
  parseFormulaText(
    sheet: Worksheet,
    formula: string,
    r1c1?: boolean,
    language?: LanguagePackage,
  ): string;
  compile(formula: string, r1c1?: boolean, language?: LanguagePackage): AstNode;
  validate(ast: AstNode, sheet: Worksheet): void;
}

export const engineCompileMethods: EngineCompileMethods & ThisType<CalcEngine> =
  {
    parseFormula(
      sheet: Worksheet,
      row: number,
      col: number,
      formula: string,
    ): string {
      const text = this.parseFormulaText(
        sheet,
        formula,
        this.isR1C1(),
        getActiveCalcLanguagePackage(),
      );
      this.validateStructured(
        this.compile(formula, this.isR1C1(), getActiveCalcLanguagePackage()),
        sheet,
        row,
        col,
      );
      return text;
    },

    parseFormulaText(
      this: CalcEngine,
      sheet: Worksheet,
      formula: string,
      r1c1 = this.isR1C1(),
      language?: LanguagePackage,
    ): string {
      const ast = this.compile(formula, r1c1, language);
      this.validate(ast, sheet);
      return astToText(ast, { r1c1 });
    },

    compile(
      this: CalcEngine,
      formula: string,
      r1c1 = this.isR1C1(),
      language?: LanguagePackage,
    ): AstNode {
      if (
        this.lastParsed &&
        this.lastParsed.text === formula &&
        this.lastParsed.r1c1 === r1c1 &&
        this.lastParsed.language === language?.languageName
      )
        return this.lastParsed.ast;
      const ast = parseFormula(formula, { r1c1, language });
      this.lastParsed = {
        text: formula,
        r1c1,
        ast,
        language: language?.languageName,
      };
      return ast;
    },

    validate(ast: AstNode, sheet: Worksheet): void {
      validate(this, ast, sheet);
    },
  };
