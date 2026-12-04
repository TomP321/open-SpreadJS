import { clone, type Style } from './primitives.ts';
import type { Worksheet } from './worksheet.ts';

export type NamedCellTemplate = {
  name?: string;
  style?: Partial<Style> | string;
  conditionalFormats?: object[];
  dataValidations?: object[];
  cellStates?: object[];
};

export class NamedCellTemplatesManager {
  private templates = new Map<string, NamedCellTemplate>();

  add(name: string, template: NamedCellTemplate): void {
    this.templates.set(name, { ...clone(template), name });
  }
  get(name: string): NamedCellTemplate | null {
    const template = this.templates.get(name);
    return template ? clone(template) : null;
  }
  all(): NamedCellTemplate[] { return [...this.templates.values()].map(template => clone(template)); }
  has(name: string): boolean { return this.templates.has(name); }
  remove(name: string): NamedCellTemplate | null {
    const template = this.get(name);
    this.templates.delete(name);
    return template;
  }
  clear(): void { this.templates.clear(); }
  createFromCell(name: string, sheet: Worksheet, row: number, col: number, options: {
    style?: boolean; conditionalFormat?: boolean; dataValidation?: boolean; cellState?: boolean;
  } = {}): void {
    const style = options.style === false ? undefined : sheet.getStyle(row, col);
    const rules = options.conditionalFormat === false ? [] : sheet.conditionalFormats.getRules(row, col);
    // getDataValidator returns unknown; legacy custom validators may expose only toJSON.
    const validator = options.dataValidation === false ? null : sheet.getDataValidator(row, col) as
      { toJSON?: () => object } | null;
    const cellStates = options.cellState === false ? [] : sheet.cellStates._at(row, col);
    this.add(name, {
      ...(style ? { style } : {}),
      ...(rules.length ? { conditionalFormats: rules.map(rule => rule.toJSON()) } : {}),
      ...(validator?.toJSON ? { dataValidations: [validator.toJSON()] } : {}),
      ...(cellStates.length ? { cellStates } : {}),
    });
  }
}
