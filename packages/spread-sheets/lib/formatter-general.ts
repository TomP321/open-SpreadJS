import { FormatterBase } from './formatter-base.ts';
import type { CultureInfo } from './culture.ts';
import { ownMembers } from './not-implemented.ts';
import { installFormatterMethods } from './formatter-methods.ts';

/**
 * Converts cell values to display text and parses edited text using spreadsheet
 * format patterns and the selected culture. A missing pattern means General.
 * @example
 * const formatter = new GC.Spread.Formatter.GeneralFormatter('0.00', 'en-US');
 * formatter.format(3); // '3.00'
 */
export class GeneralFormatter extends FormatterBase {
  constructor(
    format?: string,
    cultureName?: string,
  ) {
    super(format, cultureName);
  }
  /** The stored pattern; a general formatter without one behaves as `General`. */
  private get pattern(): string {
    return this.formatCached || 'General';
  }
  /** Reads the current pattern; passing a string replaces it and returns this formatter. */
  formatString(): string;
  /** An empty pattern resets formatting to General. */
  formatString(value: string): this;
  formatString(value?: string): string | this {
    if (value === undefined) return this.pattern;
    this.formatCached = value || 'General';
    return this;
  }
  /**
   * The general formatter serialises as the pattern plus the culture it localises
   * with — under the key `customerCultureName`, unlike the base class — and carries
   * no `typeName`.
   */
  toJSON(): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    if (this.formatCached !== undefined) result.formatCached = this.formatCached;
    if (this.cultureName !== undefined) result.customerCultureName = this.cultureName;
    return result;
  }
  declare private culture: () => CultureInfo;
  declare private localizeNumber: (text: string, culture: CultureInfo, section: string, numericGeneral?: boolean) => string;
  declare private localizeDate: (text: string, culture: CultureInfo) => string;
  declare private content: (text: string, culture: CultureInfo) => { type: string; value: string }[];
  declare private parseNumber: (input: string, culture: CultureInfo, editorMode?: boolean) => number | null;
  declare private parseDate: (text: string, culture: CultureInfo) => Date | null;
}

installFormatterMethods(GeneralFormatter.prototype);

// The official contract declares `format`/`parse` on `GeneralFormatter` too;
// `format` is an own override, the inherited pair is re-declared as own
// descriptors (TASK 105, same pattern as the slicer/chart anchors).
ownMembers(GeneralFormatter, 'format', 'formatString', 'parse');
