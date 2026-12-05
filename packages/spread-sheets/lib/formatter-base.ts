import { instanceProperties } from './not-implemented.ts';

/** Interfaccia delle istanze di `GC.Spread.Formatter.FormatterBase`. */
export interface FormatterBase {
  /** Stringa di formato con cui è stato creato il formatter. */
  formatCached: string | undefined;
  /** Nome della cultura usata dal formatter per localizzare numeri e date. */
  cultureName: string | undefined;
  /** Nome del tipo usato nella serializzazione del formatter; la classe base restituisce `''`. */
  typeName: string;
  /** Legge il formato memorizzato, oppure undefined se non impostato. Passare un valore non lo modifica. */
  formatString(): string | undefined;
  formatString(value: string): string | undefined;
  /** Metodo da ridefinire nelle sottoclassi; la classe base restituisce null per qualsiasi valore in ingresso. */
  format(obj: unknown, options?: Record<string, unknown>): string | null;
  /** Metodo da ridefinire nelle sottoclassi; la classe base restituisce null per qualsiasi stringa. */
  parse(text: string): unknown;
  /** Serializza i campi dati propri del formatter. */
  toJSON(): Record<string, unknown>;
  /** Copia i campi di un formatter serializzato in questa istanza. */
  fromJSON(settings: Record<string, unknown> | undefined): void;
}
/**
 * `FormatterBase` is callable as well as constructible, because the documented
 * subclass pattern is `function MyFormatter(format, culture) { FormatterBase.apply(this, arguments); … }`
 * with `MyFormatter.prototype = new FormatterBase()`. An ES class could not be
 * used that way, so this is a plain constructor function with its members on the
 * prototype, which behaves identically for `new FormatterBase(…)` and `instanceof`.
 */
export interface FormatterBaseConstructor {
  new (format?: string, cultureName?: string): FormatterBase;
  (format?: string, cultureName?: string): void;
  prototype: FormatterBase;
}

function FormatterBaseImpl(
  this: FormatterBase,
  format?: string,
  cultureName?: string,
): void {
  this.formatCached = format;
  this.cultureName = cultureName;
  this.typeName = '';
}

// TypeScript cannot express this callable constructor and its separately installed prototype.
/**
 * Costruttore estendibile per memorizzare un formato e una cultura opzionale.
 * Ridefinisci format e parse per le conversioni specifiche della tua applicazione;
 * le implementazioni base restituiscono null e non formattano numeri o date.
 */
export const FormatterBase =
  FormatterBaseImpl as unknown as FormatterBaseConstructor;

Object.defineProperties(FormatterBase.prototype, {
  formatString: {
    configurable: true,
    writable: true,
    value: function (this: FormatterBase, value?: string): string | undefined {
      // The base ignores any value argument (trial probe) and answers the stored
      // pattern as-is: no pattern, no string (trial probe answers `undefined`).
      void value;
      return this.formatCached;
    },
  },
  format: {
    configurable: true,
    writable: true,
    value: function (
      this: FormatterBase,
      _obj: unknown,
      _options?: Record<string, unknown>,
    ): string | null {
      return null;
    },
  },
  parse: {
    configurable: true,
    writable: true,
    value: function (this: FormatterBase, _text: string): unknown {
      return null;
    },
  },
  /**
   * Serialises the own data fields in the order they were created:
   * `{ formatCached, cultureName, typeName }`, plus whatever a subclass or a
   * `fromJSON` call added afterwards. Fields without a value are left out, so
   * `new FormatterBase().toJSON()` answers `{ typeName: '' }`.
   */
  toJSON: {
    configurable: true,
    writable: true,
    value: function (this: FormatterBase): Record<string, unknown> {
      const result: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(this)) {
        if (typeof value === 'function' || value === undefined) continue;
        result[key] = value;
      }
      return result;
    },
  },
  fromJSON: {
    configurable: true,
    writable: true,
    value: function (
      this: FormatterBase & Record<string, unknown>,
      settings: Record<string, unknown> | undefined,
    ): void {
      if (!settings) return;
      for (const [key, value] of Object.entries(settings)) this[key] = value;
    },
  },
});
// `typeName` is a declared data property: the coverage report and the fallback
// test read its descriptor on the prototype, the value lives on each instance.
instanceProperties(FormatterBase, 'typeName');
