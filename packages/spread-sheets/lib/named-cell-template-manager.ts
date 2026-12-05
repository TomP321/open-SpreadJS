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
 * Registro del workbook dei descrittori riutilizzabili di formattazione, validazione e stato delle celle.
 * Aggiungere un template non modifica alcuna cella; applicalo per nome a un intervallo del foglio.
 * @remarks Parziale: i descrittori di stato delle celle sono memorizzati, ma non ancora applicati alle celle di destinazione.
 * @example
 * const templates = workbook.namedCellTemplates;
 * templates.createFromCell('Amount', sheet, 0, 0);
 * sheet.getRange(1, 0, 3, 1).applyNamedCellTemplate('Amount');
 */
export class NamedCellTemplatesManager {
  private templates = new Map<string, NamedCellTemplate>();

  /** Memorizza una copia del descrittore con un nome, sostituendo l'eventuale voce omonima. */
  add(name: string, template: NamedCellTemplate): void {
    this.templates.set(name, { ...clone(template), name });
  }
  /** Restituisce una copia del descrittore indicato, oppure null se assente. */
  get(name: string): NamedCellTemplate | null {
    const template = this.templates.get(name);
    return template ? clone(template) : null;
  }
  /** Restituisce copie dei descrittori registrati in ordine di inserimento. */
  all(): NamedCellTemplate[] {
    return [...this.templates.values()].map((template) => clone(template));
  }
  has(name: string): boolean {
    return this.templates.has(name);
  }
  /** Rimuove la voce indicata e ne restituisce una copia, oppure null se assente. */
  remove(name: string): NamedCellTemplate | null {
    const template = this.get(name);
    this.templates.delete(name);
    return template;
  }
  clear(): void {
    this.templates.clear();
  }
  /** Acquisisce formattazione, regole corrispondenti, validazione serializzabile e stato di una cella con indici a partire da zero; false esclude la rispettiva categoria. Non acquisisce il valore o la formula. */
  createFromCell(
    name: string,
    sheet: Worksheet,
    row: number,
    col: number,
    options: {
      style?: boolean;
      conditionalFormat?: boolean;
      dataValidation?: boolean;
      cellState?: boolean;
    } = {},
  ): void {
    const style =
      options.style === false ? undefined : sheet.getStyle(row, col);
    const rules =
      options.conditionalFormat === false
        ? []
        : sheet.conditionalFormats.getRules(row, col);
    // getDataValidator returns unknown; legacy custom validators may expose only toJSON.
    const validator =
      options.dataValidation === false
        ? null
        : (sheet.getDataValidator(row, col) as {
            toJSON?: () => object;
          } | null);
    const cellStates =
      options.cellState === false ? [] : sheet.cellStates._at(row, col);
    this.add(name, {
      ...(style ? { style } : {}),
      ...(rules.length
        ? { conditionalFormats: rules.map((rule) => rule.toJSON()) }
        : {}),
      ...(validator?.toJSON ? { dataValidations: [validator.toJSON()] } : {}),
      ...(cellStates.length ? { cellStates } : {}),
    });
  }
}
