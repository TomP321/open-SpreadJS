import type { JsonRecord } from '../serialization.ts';

/** One sheet tab style, as `sheetTabStyles.add` receives it. */
export interface SheetTabStyle {
  backColor?: string;
  foreColor?: string;
  font?: string;
  icons?: { name?: string; image?: string; size?: number }[];
}
/** Styles of one sheet, keyed by the numeric `SheetTabState` value. */
export type SheetTabStyles = Record<string, SheetTabStyle>;
/** Every sheet's tab styles, keyed by sheet name. */
export type SheetNameTabStyleMap = Record<string, SheetTabStyles>;
/** A custom document property. */
export interface CustomDocumentProperty {
  name: string;
  value?: string | number | boolean | Date;
  linkTarget?: string;
}
/** Core document properties (only the ones present in the JSON are readable). */
export type CoreDocProps = JsonRecord;
/** Application document properties. */
export type AppDocProps = JsonRecord;
