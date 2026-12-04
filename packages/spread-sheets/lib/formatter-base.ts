import { instanceProperties } from './not-implemented.ts';

/** Instance surface of `GC.Spread.Formatter.FormatterBase`. */
export interface FormatterBase {
  /** Format string this formatter was built with. */
  formatCached: string | undefined;
  /** Culture name this formatter localises numbers and dates with. */
  cultureName: string | undefined;
  /** Type name used when the formatter is serialised; the base answers `''`. */
  typeName: string;
  /** Reads the stored pattern, or undefined if unset. Passing a value does not change it. */
  formatString(): string | undefined;
  formatString(value: string): string | undefined;
  /** Subclass hook; the base returns null for every input. */
  format(obj: unknown, options?: Record<string, unknown>): string | null;
  /** Subclass hook; the base returns null for every string. */
  parse(text: string): unknown;
  /** Serialises the formatter's own data fields. */
  toJSON(): Record<string, unknown>;
  /** Copies the fields of a serialised formatter onto this instance. */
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

function FormatterBaseImpl(this: FormatterBase, format?: string, cultureName?: string): void {
  this.formatCached = format;
  this.cultureName = cultureName;
  this.typeName = '';
}

// TypeScript cannot express this callable constructor and its separately installed prototype.
/**
 * Extensible formatter constructor for storing a pattern and optional culture.
 * Override format and parse to supply application-specific conversions; the base
 * implementations return null and do not perform number or date formatting.
 */
export const FormatterBase = FormatterBaseImpl as unknown as FormatterBaseConstructor;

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
    value: function (this: FormatterBase, _obj: unknown, _options?: Record<string, unknown>): string | null {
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
    value: function (this: FormatterBase & Record<string, unknown>, settings: Record<string, unknown> | undefined): void {
      if (!settings) return;
      for (const [key, value] of Object.entries(settings)) this[key] = value;
    },
  },
});
// `typeName` is a declared data property: the coverage report and the fallback
// test read its descriptor on the prototype, the value lives on each instance.
instanceProperties(FormatterBase, 'typeName');
