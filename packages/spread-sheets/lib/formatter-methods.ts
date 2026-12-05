import type { FormattedData } from './formatter-data.ts';
import { renderMethods } from './formatter-render.ts';
import { parseMethods } from './formatter-parse.ts';
import { localizationMethods } from './formatter-localization.ts';
import { parseNumberMethods } from './formatter-parse-number.ts';
import { parseDateMethods } from './formatter-parse-date.ts';

declare module './formatter-general.ts' {
  interface GeneralFormatter {
    /**
     * Formatta un valore senza modificare il dato originale.
     * @param {unknown} value - Valore della cella (le date usano l’ora civile locale; le date numeriche sono seriali del foglio di calcolo).
     * @param {FormattedData | undefined} [data] - Oggetto di output opzionale per il colore condizionale e i token del testo visualizzato.
     * @returns {string} - Testo da visualizzare; null e undefined diventano stringhe vuote.
     * @remarks Parziale: i formati non supportati generano un avviso una sola volta e ripiegano sulla visualizzazione General.
     */
    format(value: unknown, data?: FormattedData): string;
    /**
     * Interpreta il testo secondo la cultura del formatter.
     * @param {string} input - Testo da convertire.
     * @param {boolean | undefined} [fromSetText] - True per assegnare il testo alla cella da codice (meno conversioni di date e booleani).
     * @returns {unknown} - Valore convertito; null se il testo è vuoto. Un testo non riconosciuto rimane testo con General, altrimenti restituisce null.
     */
    parse(input: string, fromSetText?: boolean): unknown;
  }
}

// Install extracted methods once, preserving their class descriptors and original order.
export function installFormatterMethods(prototype: object): void {
  for (const methods of [
    renderMethods,
    parseMethods,
    localizationMethods,
    parseNumberMethods,
    parseDateMethods,
  ]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors))
      descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
