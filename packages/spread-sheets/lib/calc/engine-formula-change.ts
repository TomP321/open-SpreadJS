import type { Worksheet } from '../model.ts';
import { AstNode, astToText } from './parser.ts';
import { getActiveCalcLanguagePackage } from './language-packages.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineFormulaChangeMethods {
  formulaChanged(
    sheet: Worksheet,
    row: number,
    col: number,
    formula: string | null,
    parsedAst?: AstNode,
    parsedR1c1?: boolean,
    knownUnregistered?: boolean,
  ): void;
}

export const engineFormulaChangeMethods: EngineFormulaChangeMethods &
  ThisType<CalcEngine> = {
  formulaChanged(
    sheet: Worksheet,
    row: number,
    col: number,
    formula: string | null,
    /**
     * AST already parsed from this exact text by the public `setFormula`
     * validation (via `parseFormula`). The write path then defers registration
     * while the calc service is suspended; handing the AST along saves parsing
     * the same text a second time on the flush.
     */
    parsedAst?: AstNode,
    parsedR1c1?: boolean,
    /**
     * `true` when the caller knows the cell had no stored formula, so no
     * engine registration can exist for it (the write path keeps the two in
     * lockstep) and the removal step is a guaranteed miss.
     */
    knownUnregistered?: boolean,
  ): void {
    this.sheetId(sheet);
    const key = this.key(sheet, row, col);
    if (!knownUnregistered) this.removeFormula(key);
    this.detachSpillCell(sheet, row, col, false);
    if (formula) {
      // A leading `=` was stripped on write already; only slice when present
      // (a regex replace per registered formula shows up in bulk profiles).
      const text =
        formula.charCodeAt(0) === 61 /* '=' */ ? formula.slice(1) : formula;
      let ast: AstNode | undefined =
        parsedAst && parsedR1c1 === this.isR1C1() ? parsedAst : undefined;
      if (!ast) {
        try {
          /* TASK 114: compile with the ACTIVE language package as a fallback — `parseFormula`
           * accepts both the canonical English text and the package's localized form, so a
           * formula that reaches registration still carrying localized text (an old queued
           * write, a 3rd-party store tweak) resolves `SOMMA` to `SUM` instead of producing a
           * #NAME? value. Canonical English text parses identically with or without the package. */
          ast = this.compile(
            text,
            this.isR1C1(),
            getActiveCalcLanguagePackage(),
          );
        } catch {
          ast = undefined;
        }
      }
      if (ast) {
        // The reused write-side AST was rendered to `text` by `parseFormula`
        // itself, so `text` is already canonical; otherwise skip the
        // re-render when the input text matches what the AST would print.
        let canonical = text;
        if (ast !== parsedAst || parsedR1c1 !== this.isR1C1()) {
          const rendered = astToText(ast, { r1c1: this.isR1C1() });
          if (rendered !== text) canonical = rendered;
        }
        this.installFormula(sheet, row, col, ast, canonical, false, key);
      }
    }
    this.pending.push({ sheet, row, col, key });
  },
};
