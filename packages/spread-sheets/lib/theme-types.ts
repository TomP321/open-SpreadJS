export type ColorSchemeKey =
  | 'background1'
  | 'background2'
  | 'text1'
  | 'text2'
  | 'accent1'
  | 'accent2'
  | 'accent3'
  | 'accent4'
  | 'accent5'
  | 'accent6'
  | 'hyperlink'
  | 'followedHyperlink';

/** JSON colour record: alpha plus red/green/blue channels (0..255). */
export interface ColorRGBA {
  a: number;
  r: number;
  g: number;
  b: number;
}

/** Serialised theme value as it appears in `sheet.toJSON().theme`. */
export type ThemeValue = string | Record<string, unknown>;
/** Per-script fallback typeface inside a serialised theme font. */
export interface ScriptTypeface {
  script: string;
  typeface: string;
}
