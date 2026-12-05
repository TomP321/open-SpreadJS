import { astToText, parseFormula, translateRefs } from './calc/parser.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionTranslateFormulaMethods = {
  _translateFormula(formula: string, dr: number, dc: number): string {
    try {
      return astToText(translateRefs(parseFormula(formula), dr, dc));
    } catch {
      return formula;
    }
  },
} satisfies ThisType<InteractionState>;
