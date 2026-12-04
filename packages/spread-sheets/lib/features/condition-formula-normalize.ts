import { getActiveCalcLanguagePackage } from '../calc/language-packages.ts';
import { astToText, parseFormula } from '../calc/parser.ts';

/** Canonical English form of a conditional-format rule formula typed in any accepted grammar. */
export function normalizeRuleFormula(text: string): string {
  const language = getActiveCalcLanguagePackage();
  if (!language) return text;
  try {
    return astToText(parseFormula(text.replace(/^=/, ''), { language }), {});
  } catch {
    return text;
  }
}
