import type { Workbook, Worksheet } from '../model.ts';
import { Evaluator, builtinNames } from './evaluate.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineAccessorsMethods {
  get evaluatorInstance(): Evaluator;
  get workbookRef(): Workbook;
  formulaFunctionNames(sheet: Worksheet): string[];
  get functionNames(): string[];
}

export const engineAccessorsMethods: EngineAccessorsMethods &
  ThisType<CalcEngine> = {
  get evaluatorInstance(): Evaluator {
    return this.evaluator;
  },

  get workbookRef(): Workbook {
    return this.workbook;
  },

  formulaFunctionNames(sheet: Worksheet): string[] {
    return [
      ...this.customFunctions.keys(),
      ...this.globalFunctions.keys(),
      ...(this.sheetFunctions.get(sheet)?.keys() ?? []),
    ];
  },

  get functionNames(): string[] {
    return builtinNames();
  },
};
