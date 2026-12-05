import { clone, type Style } from './primitives.ts';
import type { Worksheet } from './worksheet.ts';

export type NamedCellTemplate = {
  name?: string;
  style?: Partial<Style> | string;
  conditionalFormats?: object[];
  dataValidations?: object[];
  cellStates?: object[];
};

/**
 * Workbook registry of reusable cell formatting, validation and state descriptors.
 * Adding a template does not change any cells; apply it to a worksheet range by name.
 * @remarks Cell state descriptors are stored but are not applied to target cells yet.
 * @example
 * const templates = workbook.namedCellTemplates;
 * templates.createFromCell('Amount', sheet, 0, 0);
 * sheet.getRange(1, 0, 3, 1).applyNamedCellTemplate('Amount');
 */
export class NamedCellTemplatesManager {
  private templates = new Map<string, NamedCellTemplate>();

  /** Stores a cloned descriptor under a name, replacing any entry with that name. */
  add(name: string, template: NamedCellTemplate): void {
    this.templates.set(name, { ...clone(template), name });
  }
  /** Returns a copy of the named descriptor, or null if absent. */
  get(name: string): NamedCellTemplate | null {
    const template = this.templates.get(name);
    return template ? clone(template) : null;
  }
  /** Returns copies of the registered descriptors in insertion order. */
  all(): NamedCellTemplate[] { return [...this.templates.values()].map(template => clone(template)); }
  has(name: string): boolean { return this.templates.has(name); }
  /** Removes the named entry and returns a copy of it, or null if absent. */
  remove(name: string): NamedCellTemplate | null {
    const template = this.get(name);
    this.templates.delete(name);
    return template;
  }
  clear(): void { this.templates.clear(); }
  /** Captures formatting, matching rules, serializable validation and state at a zero-based cell; false opts out of each category. Does not capture the value or formula. */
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
