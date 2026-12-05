import type { CultureInfo } from './culture.ts';

/** Internal view of the formatter used by the extracted prototype methods. */
export interface FormatterState {
  cultureName: string | undefined;
  readonly pattern: string;
  culture(): CultureInfo;
  localizeNumber(
    text: string,
    culture: CultureInfo,
    section: string,
    numericGeneral?: boolean,
  ): string;
  localizeDate(text: string, culture: CultureInfo): string;
  content(
    text: string,
    culture: CultureInfo,
  ): { type: string; value: string }[];
  parseNumber(
    input: string,
    culture: CultureInfo,
    editorMode?: boolean,
  ): number | null;
  parseDate(text: string, culture: CultureInfo): Date | null;
}
