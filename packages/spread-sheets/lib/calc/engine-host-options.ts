import type { Worksheet } from '../model.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineHostOptionsMethods {
  sheetFromName(name: string): Worksheet | undefined;
  isR1C1(): boolean;
  allowDynamicArray(): boolean;
}

export const engineHostOptionsMethods: EngineHostOptionsMethods &
  ThisType<CalcEngine> = {
  sheetFromName(name: string): Worksheet | undefined {
    return this.workbook.sheets.find(
      (sheet) => sheet.name().toLowerCase() === name.toLowerCase(),
    );
  },

  isR1C1(): boolean {
    if (this.r1c1Cache === undefined)
      this.r1c1Cache = Number(this.workbook.options.referenceStyle) === 1;
    return this.r1c1Cache;
  },

  allowDynamicArray(): boolean {
    if (this.dynamicCache === undefined)
      this.dynamicCache = Boolean(this.workbook.options.allowDynamicArray);
    return this.dynamicCache;
  },
};
