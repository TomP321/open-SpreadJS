/** A cell style decoded from pasted HTML (only the properties Excel can carry). */
export interface PastedCellStyle {
  font?: string;
  fontWeight?: string;
  fontStyle?: string;
  foreColor?: string;
  backColor?: string;
  /** `HorizontalAlign`: 0 left, 1 center, 2 right. */
  hAlign?: number;
  /** `VerticalAlign`: 0 top, 1 center, 2 bottom. */
  vAlign?: number;
  /** `Underline`: 1 underlines (the trial's `textDecoration: 1`). */
  textDecoration?: number;
  /** Number format from `mso-number-format`. */
  formatter?: string;
  wordWrap?: boolean;
  /** TASK 136 (battery key ui-comment-date-copy): set when the declaration list mentions
   * `white-space` at all. In the trial's own clipboard flavour (`gc-sjs-clipboard="true"`) a
   * `nowrap` is a table-layout artefact: the paste then carries NO wordWrap in the record. */
  wrapDeclared?: boolean;
}

/** One grid position of a pasted HTML table: `text === null` means "style only, no value". */
export interface PastedCell {
  text: string | null;
  style?: PastedCellStyle;
  /** On the anchor of a `colspan`/`rowspan`: the size of the merge the trial re-creates. */
  span?: { rowCount: number; colCount: number };
}

/** What a pasted text becomes: a value, plus the number format the trial shows it with. */
export interface PastedValue {
  value: unknown;
  /** Set when the trial stores the text as a formula (`-42.5`, `+7`). */
  formula?: string;
  /** Number format the pasted value is displayed with; `''` means "General" (no format). */
  formatter?: string;
}

/** A decoded style while it is still being assembled (the px size is folded into `font` later). */
export interface DraftStyle extends PastedCellStyle {
  family?: string;
  sizePx?: string;
}

/** CSS class rules of the pasted document, `.xl66 { … }` → `{ xl66: {…} }`. */
export type RuleMap = Map<string, DraftStyle>;
