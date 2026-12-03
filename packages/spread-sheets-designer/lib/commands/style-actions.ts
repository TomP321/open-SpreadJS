/* Cell style commands: font, alignment, number format, borders, merge,
 * format painter and the Format Cells dialog applier, plus the ribbon's
 * static font/format lists. */
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { SelectionRange, Worksheet } from '../core-internals.ts';
import { internals, recordView, styleWriter } from '../core-internals.ts';
import type { GC } from '@mescius/spread-sheets';
import { activeRanges, activeSheet, currentStyle } from './base.ts';
import { localizeFormatInput, numberFormatterFor, UNDERLINE_DECORATION } from '../dialogs/number-format.ts';

export { UNDERLINE_DECORATION } from '../dialogs/number-format.ts';

export const H = { left: 0, center: 1, right: 2, general: 3, top: 0, middle: 1, bottom: 2 } as const;

// TASK 87: `text` is a resource placeholder (resolved at render time); `value`
// stays the real format code the selection logic and the sheet use.
export const formatList = [
  { text: '${res.ribbon.home.general}', value: 'General', iconClass: 'number-format-general' },
  { text: '${res.ribbon.home.number}', value: '0.00', iconClass: 'number-format-number' },
  // TASK 107 (measured cell by cell on the trial's Number combo gallery, `.probe/t107`): the trial
  // writes the Excel BUILT-IN codes with the culture tag — Currency `[$$-409]#,##0.00`, Accounting
  // the four-part ` _(` form, Long Date/Time carry `[$-409]`, and the gallery's Percentage is the
  // two-decimal `0.00%` (the Number group's % BUTTON is `0%`, which stays as it is).
  { text: '${res.ribbon.home.currency}', value: '[$$-409]#,##0.00', iconClass: 'number-format-currency' },
  { text: '${res.ribbon.home.accounting}', value: '_([$$-409]* #,##0.00_);_([$$-409]* (#,##0.00);_([$$-409]* "-"??_);_(@_)', iconClass: 'number-format-accounting' },
  { text: '${res.ribbon.home.shortDate}', value: 'm/d/yyyy', iconClass: 'number-format-shortdate' },
  { text: '${res.ribbon.home.longDate}', value: '[$-409]dddd, mmmm dd, yyyy', iconClass: 'number-format-longdate' },
  { text: '${res.ribbon.home.time}', value: '[$-409]h:mm:ss AM/PM', iconClass: 'number-format-time' },
  { text: '${res.ribbon.home.percentage}', value: '0.00%', iconClass: 'number-format-percentage' },
  { text: '${res.ribbon.home.fraction}', value: '# ?/?', iconClass: 'number-format-fraction' },
  { text: '${res.ribbon.home.scientific}', value: '0.00E+00', iconClass: 'number-format-scientific' },
  { text: '${res.ribbon.home.text}', value: '@', iconClass: 'number-format-text' },
];

export const fontFamilies = [
  'Arial', 'Arial Black', 'Calibri', 'Cambria', 'Candara', 'Century', 'Courier New', 'Comic Sans MS',
  'Garamond', 'Georgia', 'Malgun Gothic', 'Mangal', 'Meiryo', 'MS Gothic', 'MS Mincho', 'MS PGothic',
  'MS PMincho', 'Tahoma', 'Times', 'Times New Roman', 'Trebuchet MS', 'Verdana', 'Wingdings',
];

export const fontSizes = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 26, 28, 36, 48, 72];

export function setStyleProperty(sheet: Worksheet, ranges: SelectionRange[], property: string, value: unknown): void {
  for (const range of ranges) {
    const r = range.row, c = range.col;
    const rows = r < 0 ? [r] : Array.from({ length: range.rowCount }, (_, i) => r + i);
    const cols = c < 0 ? [c] : Array.from({ length: range.colCount }, (_, i) => c + i);
    if (r < 0 && range.rowCount > 1) rows.splice(0, rows.length, ...Array.from({ length: range.rowCount }, (_, i) => i));
    for (const row of rows) for (const col of cols) internals(sheet)._setStyleProperty(row, col, property, value);
  }
}

export function applyStyle(d: Designer, property: string, value: unknown): void {
  setStyleProperty(activeSheet(d), activeRanges(activeSheet(d)), property, value);
}

/* TASK 90 (`.probe/t90/fonts-r1.json`, `.probe/t90/decoration-r1.json`): the trial's font commands
 * write the LONG-HAND member and let the style recompose the `font` shorthand from its parts —
 * the cell it produced for a ribbon Bold on a size-only cell is `{font:'bold 11pt', fontWeight:
 * 'bold', fontSize:'11pt'}`, for the family combo `{font:'italic bold 20pt Georgia', ...}`, for the
 * steppers `{font:'12pt', fontSize:'12pt'}`. Writing the fragment itself (`font:'bold'`,
 * `font:'12pt'`) put a shorthand without size or family into the cell: `getActualStyle().font`
 * reported that fragment, it is not a valid `ctx.font` value, Chromium silently ignored the
 * assignment and the cell was drawn in whatever font the canvas last used — the user's "the font
 * falls back to a default" and the bold glitches (symptoms A and B). Writing only the long-hands
 * makes every font command rebuild the full shorthand from the cell's current font, including
 * sizes/families inherited from a named, row, column or area default style. */
export function setBold(d: Designer, on: unknown): void {
  applyStyle(d, 'fontWeight', on ? 'bold' : 'normal');
}
export function setItalic(d: Designer, on: unknown): void {
  applyStyle(d, 'fontStyle', on ? 'italic' : 'normal');
}
const TEXT_UNDERLINE = 1;
const TEXT_DOUBLE_UNDERLINE = 8;

/** Trial (TASK 90): the Underline / Double Underline checkboxes toggle their bit in the cell's
 *  `TextDecorationType` mask and keep the other decorations — a strikethrough cell measured
 *  2 -> 3 (underline added) -> 2 (underline removed). A bare execute (no value) clears the
 *  decoration, the value the TASK 75 sweep recorded. */
export function setDecorationToggle(d: Designer, bit: number, on: unknown): void {
  if (on === undefined) {
    applyStyle(d, 'textDecoration', 0);
    return;
  }
  const sheet = activeSheet(d);
  const siblings = bit === TEXT_DOUBLE_UNDERLINE ? TEXT_UNDERLINE : TEXT_DOUBLE_UNDERLINE;
  for (const range of activeRanges(sheet)) {
    const r = range.row, c = range.col;
    const rows = r < 0 ? [r] : Array.from({ length: range.rowCount }, (_, i) => r + i);
    const cols = c < 0 ? [c] : Array.from({ length: range.colCount }, (_, i) => c + i);
    for (const row of rows) for (const col of cols) {
      const mask = Number(sheet.getActualStyle(row, col).textDecoration ?? 0) >>> 0;
      const next = on ? (mask | bit) & ~siblings : mask & ~bit;
      internals(sheet)._setStyleProperty(row, col, 'textDecoration', next);
    }
  }
  d.invalidate();
}
export function setUnderline(d: Designer, on: unknown): void {
  setDecorationToggle(d, TEXT_UNDERLINE, on);
}
export function setDoubleUnderline(d: Designer, on: unknown): void {
  setDecorationToggle(d, TEXT_DOUBLE_UNDERLINE, on);
}
/** Trial shorthand: the font name goes into `fontFamily`; `font` follows the style's parts. */
export function setFontFamily(d: Designer, family: unknown): void {
  applyStyle(d, 'fontFamily', String(family));
}
/** Trial shorthand: the point size goes into `fontSize`; `font` follows the style's parts. */
export function setFontSizePt(d: Designer, size: number): void {
  applyStyle(d, 'fontSize', `${size}pt`);
}
/** Effective font size in points: the trial's unstyled cell computes as 11pt (15px). */
export function effectiveFontSizePt(style: Record<string, unknown>): number {
  const raw = String(style.fontSize ?? '15px');
  const n = Number.parseFloat(raw);
  return raw.endsWith('px') ? n * 0.75 : n;
}

export function setNumberFormat(d: Designer, value: string): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row), c = Math.max(0, range.col);
    const rows = range.row < 0 ? [range.row] : Array.from({ length: range.rowCount }, (_, i) => r + i);
    const cols = range.col < 0 ? [range.col] : Array.from({ length: range.colCount }, (_, i) => c + i);
    /* Trial (TASK 75 sweep): General sets an empty formatter object (the General
     * formatter), not a missing one. */
    for (const row of rows) for (const col of cols) internals(sheet)._setStyleProperty(row, col, 'formatter', value === 'General' ? {} : value);
  }
}

/* TASK 156 (`.probe/t156/decimals-before.json`): Increase/Decrease Decimals follow the trial
 * exactly: every click adds or REMOVES ONE digit (`0%` -> `0.0%` -> `0.00%`, `0.00%` -> `0.0%`
 * -> `0%`), and dropping the last one removes the dot too. A section without a decimal part
 * gets `.0` inserted after its LAST plain digit placeholder, so suffixes (`%`, `_`, ` "pcs"`)
 * stay in place; the accounting padding `??` behaves the same way (`??` -> `???`). General
 * increases to `0.0`; sections without a usable placeholder (dates, `@`, `_(@_)`, fractions
 * with `/`) are left alone, and every section shifts together (the trial shifted all three
 * numeric sections of the accounting format at once).
 * The old code appended `.0` after the whole section — `0%` became the broken `0%.0` (rendered
 * as the text "25.60") — and multi-section formats (accounting) were collapsed to one section. */

/** Split a format code on the section separator `;` outside of quotes, brackets and escapes. */
function splitFormatSections(format: string): string[] {
  const sections: string[] = [];
  let current = '';
  for (let i = 0; i < format.length; i++) {
    const ch = format[i];
    if (ch === '"' || ch === '[') {
      const end = format.indexOf(ch === '"' ? '"' : ']', i + 1);
      if (end === -1) { current += format.slice(i); break; }
      current += format.slice(i, end + 1);
      i = end;
      continue;
    }
    if (ch === '\\') { current += format.slice(i, i + 2); i++; continue; }
    if (ch === ';') { sections.push(current); current = ''; continue; }
    current += ch;
  }
  sections.push(current);
  return sections;
}

/** The format-code characters of one section (quotes, bracket blocks and escape pairs skipped). */
function codeChars(section: string): { index: number; ch: string }[] {
  const out: { index: number; ch: string }[] = [];
  for (let i = 0; i < section.length; i++) {
    const ch = section[i];
    if (ch === '"' || ch === '[') {
      const end = section.indexOf(ch === '"' ? '"' : ']', i + 1);
      if (end === -1) break;
      i = end;
      continue;
    }
    if (ch === '\\') { i++; continue; }
    out.push({ index: i, ch });
  }
  return out;
}

/** Shift the decimal part of one section by one digit: add/remove a digit in the `.00` group,
 *  add/remove one `?` in a padding group (accounting), or insert `.0` after the last plain
 *  digit placeholder when the section has neither. */
function bumpDecimalsSection(section: string, delta: number): string {
  const code = codeChars(section);
  // Fraction sections (`# ?/?`, `# ??/??`): the trial leaves them alone (probe `fraction`).
  if (code.some((t) => t.ch === '/')) return section;
  const isDigit = (ch: string): boolean => ch === '0' || ch === '#';
  const isPad = (ch: string): boolean => ch === '?';
  let dot = -1;
  let dotK = -1;
  let end = -1; // exclusive index into `code` of the decimal digits
  for (let k = 0; k < code.length; k++) {
    if (code[k].ch !== '.') continue;
    let j = k + 1;
    while (j < code.length && isDigit(code[j].ch)) j++;
    if (j === k + 1) continue;
    dot = code[k].index;
    dotK = k;
    end = j;
    break;
  }
  if (dot >= 0) {
    const stop = code[end - 1].index + 1;
    const digits = end - dotK - 1;
    if (delta > 0) return section.slice(0, stop) + '0' + section.slice(stop);
    if (digits > 1) return section.slice(0, dot + 1) + '0'.repeat(digits - 1) + section.slice(stop);
    return section.slice(0, dot) + section.slice(stop);
  }
  // No decimal part: the trial steps the trailing `?` padding (accounting `"-"??_` -> `"-"???_`),
  // a section with only plain digits gains `.0` after its last placeholder, anything else is a no-op.
  let runStart = -1;
  let runEnd = -1; // exclusive index into `code`
  for (let k = code.length - 1; k >= 0; k--) {
    if (isPad(code[k].ch)) { if (runEnd < 0) runEnd = k + 1; runStart = k; }
    else if (runEnd >= 0) break;
  }
  if (runStart >= 0) {
    const stop = code[runEnd - 1].index + 1;
    if (delta > 0) return section.slice(0, stop) + '?' + section.slice(stop);
    if (runEnd - runStart > 1) return section.slice(0, code[runEnd - 1].index) + section.slice(stop);
    return section;
  }
  if (delta < 0) return section;
  const placeholders = code.filter((t) => isDigit(t.ch));
  const last = placeholders[placeholders.length - 1];
  if (!last) return section;
  return section.slice(0, last.index + 1) + '.0' + section.slice(last.index + 1);
}

export function adjustDecimals(d: Designer, delta: number): void {
  const style = currentStyle(d);
  const raw = style.formatter;
  // General is an unset formatter or the empty formatter object the Number gallery writes.
  const general = raw === undefined || raw === null || (typeof raw === 'object' && Object.keys(raw).length === 0);
  // Trial (TASK 75 probe + TASK 156 `general`): General Decrease writes the empty format,
  // General Increase writes `0.0` (one digit, then 0.00, …).
  if (general) { setNumberFormat(d, delta < 0 ? '' : '0.0'); return; }
  const next = splitFormatSections(String(raw)).map((s) => bumpDecimalsSection(s, delta)).join(';');
  setNumberFormat(d, next);
}

export function setAlignment(d: Designer, property: 'hAlign' | 'vAlign', value: number): void {
  applyStyle(d, property, value);
}

/* Trial (TASK 75 probe): the Orientation gallery writes the `textIndent`/`isVerticalText`
 * defaults next to the angle; `verticalText` writes `isVerticalText:true` with angle 0. */
export function setOrientation(d: Designer, value: number, vertical = false): void {
  if (vertical) {
    applyStyle(d, 'isVerticalText', true);
    applyStyle(d, 'textOrientation', 0);
    return;
  }
  applyStyle(d, 'textIndent', 0);
  applyStyle(d, 'isVerticalText', false);
  applyStyle(d, 'textOrientation', value);
}

/* Trial border styles (TASK 75): thin = 1, thick = 5, double = 6, while No Border clears the four
 * border properties to null. TASK 157 re-measured the colour half: the trial writes real
 * `LineBorder` instances whose `color` reads back `black` (see applyBorder). */
export function applyBorder(d: Designer, kind: string): void {
  const sheet = activeSheet(d);
  // TASK 157 (`.probe/t157/k1f-border-dump.mjs`, all 13 Border commands measured over a 3x4
  // selection on the 19.2.5 trial): the trial builds a real `LineBorder` whose colour is the
  // constructor default `black` — `getStyle(r, c).borderBottom.color()` reads back `'black'` for
  // every command (thin 1, thick 5, double 6) — while the workbook JSON still writes the bare
  // `{style: n}` (LineBorder.toJSON drops the default colour, and the trial reports the same).
  const LineBorder = d.gc.Spread.Sheets.LineBorder;
  const border = (style: number) => new LineBorder('black', style as never);
  /* Trial (TASK 75 r3, 13-command probe matrix over a 3x4 selection): every border
   * command touches only the EDGE cells of the range — the bottom/top row, the left/
   * right column, the outline (outer sides only) or every side of every cell
   * (All Borders). The big `border` button defaults to the thin bottom border
   * (dispatched as `bottomBorder` by the command table). */
  type Side = [property: string, value: number | null, where: 'top' | 'bottom' | 'left' | 'right' | 'all' | 'outline-top' | 'outline-bottom' | 'outline-left' | 'outline-right'];
  let sides: Side[] = [];
  switch (kind) {
    case 'bottomBorder': sides = [['borderBottom', 1, 'bottom']]; break;
    case 'topBorder': sides = [['borderTop', 1, 'top']]; break;
    case 'leftBorder': sides = [['borderLeft', 1, 'left']]; break;
    case 'rightBorder': sides = [['borderRight', 1, 'right']]; break;
    case 'allBorder': sides = [['borderLeft', 1, 'all'], ['borderTop', 1, 'all'], ['borderRight', 1, 'all'], ['borderBottom', 1, 'all']]; break;
    case 'outsideBorder': sides = [['borderLeft', 1, 'outline-left'], ['borderTop', 1, 'outline-top'], ['borderRight', 1, 'outline-right'], ['borderBottom', 1, 'outline-bottom']]; break;
    case 'thickBoxBorder': sides = [['borderLeft', 5, 'outline-left'], ['borderTop', 5, 'outline-top'], ['borderRight', 5, 'outline-right'], ['borderBottom', 5, 'outline-bottom']]; break;
    case 'bottomDoubleBorder': sides = [['borderBottom', 6, 'bottom']]; break;
    case 'thickBottomBorder': sides = [['borderBottom', 5, 'bottom']]; break;
    case 'topBottomBorder': sides = [['borderTop', 1, 'top'], ['borderBottom', 1, 'bottom']]; break;
    case 'topThickBottomBorder': sides = [['borderTop', 1, 'top'], ['borderBottom', 5, 'bottom']]; break;
    case 'topDoubleBottomBorder': sides = [['borderTop', 1, 'top'], ['borderBottom', 6, 'bottom']]; break;
    case 'noBorder':
      sides = [['borderLeft', null, 'all'], ['borderTop', null, 'all'], ['borderRight', null, 'all'], ['borderBottom', null, 'all'],
        // Trial (TASK 75 sweep): No Border also materialises the diagonals as null.
        ['diagonalDown', null, 'all'], ['diagonalUp', null, 'all']];
      break;
    default: return;
  }
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row), c = Math.max(0, range.col);
    const rowCount = Math.max(1, range.rowCount), colCount = Math.max(1, range.colCount);
    for (let i = 0; i < rowCount; i++)
      for (let j = 0; j < colCount; j++) {
        const top = i === 0, bottom = i === rowCount - 1, left = j === 0, right = j === colCount - 1;
        for (const [property, value, where] of sides) {
          const hits = where === 'all'
            || (where === 'top' && top) || (where === 'bottom' && bottom)
            || (where === 'left' && left) || (where === 'right' && right)
            || (where === 'outline-top' && top) || (where === 'outline-bottom' && bottom)
            || (where === 'outline-left' && left) || (where === 'outline-right' && right);
          if (hits) internals(sheet)._setStyleProperty(r + i, c + j, property, value === null ? null : border(value));
        }
      }
  }
  d.invalidate();
}

/* Trial (TASK 75 r3, true multi-cell probes): the merge commands work on every execute
 * path — the earlier "bare no-op" readings were the harness collapsing the selection.
 * `mergeCells` writes only the span, `mergeAcross` one span per row (no alignment),
 * `mergeCenterButton` the span plus `hAlign: center` on the anchor. A single-cell
 * selection never creates a span; only the centre variants align it. */
export function mergeCenter(d: Designer, mode = 'center'): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row), c = Math.max(0, range.col);
    const rowCount = Math.max(1, range.rowCount), colCount = Math.max(1, range.colCount);
    if (rowCount === 1 && colCount === 1) {
      if (mode === 'center') internals(sheet)._setStyleProperty(r, c, 'hAlign', H.center);
      continue;
    }
    if (mode === 'across') {
      for (let row = r; row < r + rowCount; row++) sheet.addSpan(row, c, 1, colCount);
      continue;
    }
    sheet.addSpan(r, c, rowCount, colCount);
    // The trial's Merge & Centre writes only `hAlign: 1` on the anchor (probe: no vAlign).
    if (mode === 'center') internals(sheet)._setStyleProperty(r, c, 'hAlign', H.center);
  }
}
export function unmerge(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row), c = Math.max(0, range.col);
    for (let row = r; row < r + Math.max(1, range.rowCount); row++)
      for (let col = c; col < c + Math.max(1, range.colCount); col++) sheet.removeSpan(row, col);
  }
}
export function mergeAcross(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row), c = Math.max(0, range.col);
    for (let row = r; row < r + Math.max(1, range.rowCount); row++) sheet.addSpan(row, c, 1, Math.max(1, range.colCount));
  }
}

/** Official button field defaults; the trial omits unchanged ones from the serialized style. */
const CELL_BUTTON_DEFAULTS: [string, unknown][] = [
  ['width', 20], ['caption', ''], ['imageSrc', ''], ['captionAlign', 1], ['hoverBackColor', ''], ['buttonBackColor', ''],
];
/* TASK 149 (ex/fc-cellbutton add-caption/add-command/add-visibility-ok, official): a MODIFIED
 * existing button stores the trial's grey hover colour when its own hoverBackColor is the default. */
const MODIFIED_HOVER_BACK_COLOR = '#d3d3d3';

/** Serialize dialog button state like the official trial: the six core fields are always
 * written; styling fields only when they differ from their defaults. */
export function normalizeCellButtons(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => {
    const button = (entry ?? {}) as Record<string, unknown>;
    const touched = button.__touched === true;
    delete button.__touched;
    const out: Record<string, unknown> = {
      imageType: Number(button.imageType ?? 5),
      visibility: Number(button.visibility ?? 0),
      position: Number(button.position ?? 1),
    };
    /* TASK 149 (ex/fc-cellbutton add-ok vs add-caption/add-command/add-visibility-ok, official):
     * a FRESH untouched Add stores the full trial default record (`command:'none'`, `enabled:true`,
     * `useButtonStyle:false`, no hover color); a button the dialog EDITED stores only the changed
     * members plus the resolved grey hover colour `#d3d3d3` (the trial's editor installs it). */
    if (touched) {
      if (!button.hoverBackColor) button.hoverBackColor = MODIFIED_HOVER_BACK_COLOR;
      const command = String(button.command ?? '').trim();
      if (command && command.toLowerCase() !== 'none') out.command = command.toLowerCase();
      if (button.enabled === false) out.enabled = false;
      if (button.useButtonStyle === true) out.useButtonStyle = true;
    } else {
      out.command = String(button.command ?? 'none');
      out.enabled = button.enabled !== false;
      out.useButtonStyle = !!button.useButtonStyle;
    }
    for (const [key, fallback] of CELL_BUTTON_DEFAULTS) {
      const current = button[key] === undefined ? fallback : button[key];
      if (JSON.stringify(current) !== JSON.stringify(fallback)) out[key] = current;
    }
    const imageSize = button.imageSize as Record<string, unknown> | undefined;
    const width = Number(imageSize?.width ?? button.imageWidth ?? 16);
    const height = Number(imageSize?.height ?? button.imageHeight ?? 16);
    if (width !== 16 || height !== 16) out.imageSize = { width, height };
    return out;
  });
}

/** Keep only the decoration groups the user actually filled in. */
export function normalizeDecoration(value: unknown): Record<string, unknown> | undefined {
  const decoration = (value ?? {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  const fold = (decoration.cornerFold ?? {}) as Record<string, unknown>;
  const position = Number(fold.position ?? 0);
  const size = Number(fold.size ?? 0);
  const color = String(fold.color ?? '');
  if (position || size || color) out.cornerFold = { position, size, color };
  const icons = Array.isArray(decoration.icons) ? decoration.icons as Record<string, unknown>[] : [];
  // TASK 149 (ex/fc-decoration corner-add/size-3-ok, official): an untouched icon slot serializes as
  // nothing at all — the trial writes `icons` only for icons that actually carry a source/size.
  const filled = icons.filter((icon) => String(icon.src ?? '') || Number(icon.width ?? 16) !== 16 || Number(icon.height ?? 16) !== 16 || Number(icon.position ?? 1) !== 1);
  if (filled.length) out.icons = filled.map((icon) => ({ src: String(icon.src ?? ''), position: Number(icon.position ?? 1), width: Number(icon.width ?? 16), height: Number(icon.height ?? 16) }));
  return Object.keys(out).length ? out : undefined;
}

/** `autoFitRow` needs the canvas text measurement; headless sheets report NotImplemented. */
function fitRow(sheet: Worksheet, row: number): boolean {
  try {
    sheet.autoFitRow(row);
    return true;
  } catch (error) {
    if (/NotImplemented/.test(String((error as Error)?.message))) return false;
    throw error;
  }
}

export function applyFormatCells(d: Designer, data: Record<string, unknown>): void {
  const sheet = activeSheet(d);
  const ranges = activeRanges(sheet);
  // TASK 111: while the New Cell Style dialog is open its Format... round-trip edits a working
  // style draft instead of the cells (the trial layers Format Cells over the Style dialog and
  // writes OK into the pending named style).
  const draft = d.newCellStyleDraft ? recordView(d.newCellStyleDraft as object) : undefined;
  const set = (property: string, value: unknown): void => { if (draft) draft[property] = value; else setStyleProperty(sheet, ranges, property, value); };
  if (data.formatCode !== undefined || data.category !== undefined || data.decimals !== undefined || data.separator !== undefined
    || data.negative !== undefined || data.symbol !== undefined || data.type !== undefined || data.locale !== undefined) {
    // The Number tab owns the formatter: build the exact code the trial writes for the
    // selected category + option state (Custom uses the typed/selected code).
    const category = String(data.category ?? 'General');
    // TASK 116: a Custom code typed in the culture's own separators ("#.##0,00" in it-IT)
    // is normalized to the canonical code shape before it is written.
    const code = category === 'Custom' ? localizeFormatInput(String(data.formatCode ?? ''), d.gc) : (numberFormatterFor(category, {
      decimals: Number(data.decimals ?? 2), separator: !!data.separator, negative: Number(data.negative ?? 0),
      symbol: Number(data.symbol ?? 1), type: Number(data.type ?? 0), locale: Number(data.locale ?? 0),
    }) ?? '');
    if (draft) set('formatter', !code || code === 'General' ? undefined : code);
    else for (const range of ranges) {
      const r = Math.max(0, range.row), c = Math.max(0, range.col);
      const rows = range.row < 0 ? [range.row] : Array.from({ length: range.rowCount }, (_, i) => r + i);
      const cols = range.col < 0 ? [range.col] : Array.from({ length: range.colCount }, (_, i) => c + i);
      for (const row of rows) for (const col of cols) internals(sheet)._setStyleProperty(row, col, 'formatter', !code || code === 'General' ? undefined : code);
    }
  }
  if (data.hAlign !== undefined) set('hAlign', Number(data.hAlign));
  if (data.vAlign !== undefined) set('vAlign', Number(data.vAlign));
  if (data.indent !== undefined || data.orientation !== undefined || data.verticalText !== undefined) {
    // TASK 149 (ex/fc-alignment indent-1/indent-abc-official): an invalid indent commits as the
    // default 0; the trial omits a zero `textIndent` but still writes the orientation quartet.
    if (data.indent !== undefined) { const indent = Math.max(0, Number(data.indent) || 0); set('textIndent', indent || undefined); }
    // The trial's Orientation editor commits with the Indent spinner: editing any of these on OK
    // writes textOrientation and isVerticalText too (e.g. an angle edit alone writes isVerticalText: false).
    set('textOrientation', Number(data.orientation ?? 0));
    set('isVerticalText', !!data.verticalText);
  }
  if (data.wrapText !== undefined) set('wordWrap', !!data.wrapText);
  if (data.shrinkToFit !== undefined) set('shrinkToFit', !!data.shrinkToFit);
  if (data.showEllipsis !== undefined) set('showEllipsis', !!data.showEllipsis);
  if (data.textDirection !== undefined && data.textDirection !== '') set('textDirection', Number(data.textDirection));
  /* TASK 149 (ex/fc-alignment wrap/h-justify/h-distributed/v-justify-official, probe13-rows):
   * committing word-wrap or a justified/distributed alignment re-fits every selection row — the
   * trial materialises the fitted height (default font: 20 -> 21 px). Plain alignments do not. */
  if (!draft && (data.wrapText === true || Number(data.hAlign) === 5 || Number(data.hAlign) === 6 || Number(data.vAlign) === 3)) {
    // Headless workbooks have no text measurement (`autoFit` is NotImplemented there): the re-fit
    // is a rendering materialisation, so a measurement-less sheet keeps its row heights.
    let measure = true;
    for (const range of ranges) {
      if (range.row < 0) { for (let r = 0; measure && r < Math.max(1, range.rowCount); r++) measure = fitRow(sheet, r); continue; }
      for (let r = range.row; measure && r < range.row + Math.max(1, range.rowCount); r++) measure = fitRow(sheet, r);
    }
  }
  if (data.fontFamily !== undefined) set('fontFamily', String(data.fontFamily));
  if (data.fontStyle !== undefined) {
    set('fontStyle', /italic/i.test(String(data.fontStyle)) ? 'italic' : 'normal');
    set('fontWeight', /bold/i.test(String(data.fontStyle)) ? 'bold' : 'normal');
  } else if (data.fontWeight !== undefined) set('fontWeight', String(data.fontWeight));
  if (data.fontSize !== undefined) set('fontSize', /^\d+(?:\.\d+)?$/.test(String(data.fontSize)) ? `${data.fontSize}pt` : String(data.fontSize));
  if (data.underline !== undefined) set('textDecoration', String(data.underline) === 'None' ? 0 : 1);
  if (data.color !== undefined) set('foreColor', String(data.color));
  if (data.font !== undefined) {
    // The Font tab sends its whole widget state plus the set of touched fields; OK writes only
    // the touched members, matching the trial (probed: size/family edits alone leave foreColor
    // and textDecoration unset). textDecoration = underline bits | lineThrough(2).
    const font = data.font as { family: string; style: string; size: string; underline: number; strike: boolean; color: string; touched?: string[] };
    const touched = font.touched ?? ['family', 'style', 'size', 'underline', 'strike', 'color'];
    if (touched.includes('family')) set('fontFamily', String(font.family) || undefined);
    if (touched.includes('style')) {
      /* TASK 149 (ex/fc font-style-italic/bold/bolditalic-ok, official): the trial stores the combo's
       * DISPLAY string verbatim in fontStyle (probed {fontStyle:'Italic'}, {fontStyle:'Bold'},
       * {fontStyle:'Bold Italic'}) and writes no fontWeight from this dialog; the CSS slots accept
       * style/weight in either order, so the canvas keeps rendering. */
      set('fontStyle', String(font.style) || 'Normal');
    }
    if (touched.includes('size')) {
      /* TASK 149 (ex/fc-font-size-abc-ok, official): even non-numeric sizes get the unit appended
       * (probed: typing "abc" stores fontSize "abcpt" and NO fontFamily — the trailing family name
       * in the shorthand parser ("abcpt Calibri") is what wrote a bogus fontFamily before). */
      const size = String(font.size ?? '').trim();
      if (size) set('fontSize', `${size}pt`);
    }
    if (touched.includes('color')) set('foreColor', font.color === '' ? '#000000' : String(font.color));
    if (touched.includes('underline') || touched.includes('strike')) set('textDecoration', (UNDERLINE_DECORATION[Number(font.underline)] ?? 0) | (font.strike ? 2 : 0));
  }
  if (data.locked !== undefined) set('locked', !!data.locked);
  if (data.hidden !== undefined) set('hidden', !!data.hidden);
  // TASK 149 (ex/fc-protection-allowedit-ok, official): the trial's "Allow Edit in Cell" box writes
  // the style member `allowEditInCell` (probed unchecked: allowEditInCell:false).
  if (data.allowEdit !== undefined) set('allowEditInCell', !!data.allowEdit);
  if (data.mergeCells !== undefined) {
    // TASK 111 (trial probe): the Format Cells Merge cells box writes only the span
    // (`mergeCells` semantics), unlike the ribbon Merge & Centre which also centers;
    // a single-cell selection stays a plain cell. Merging is range-only: the New Cell
    // Style draft ignores it.
    if (draft) { /* no merges on a style draft */ }
    else if (data.mergeCells) mergeCenter(d, 'span');
    else unmerge(d);
  }
  if (data.cellButtons !== undefined) set('cellButtons', normalizeCellButtons(data.cellButtons));
  if (data.decoration !== undefined) set('decoration', normalizeDecoration(data.decoration));
  if (data.paddingLeft !== undefined || data.paddingRight !== undefined || data.paddingTop !== undefined || data.paddingBottom !== undefined) {
    set('cellPadding', `${Number(data.paddingTop ?? 0)} ${Number(data.paddingRight ?? 0)} ${Number(data.paddingBottom ?? 0)} ${Number(data.paddingLeft ?? 0)}`);
  }
  if (data.labelText !== undefined || data.labelAlignment !== undefined || data.labelVisibility !== undefined
    || data.labelMarginTop !== undefined || data.labelFontFamily !== undefined || data.labelFontSize !== undefined) {
    set('watermark', String(data.labelText ?? '') || undefined);
    set('labelOptions', {
      font: `${data.labelItalic ? 'italic' : 'normal'} ${data.labelBold ? 'bold' : 'normal'} ${String(data.labelFontSize ?? '11')}pt ${String(data.labelFontFamily ?? 'Calibri')}`,
      foreColor: String(data.labelForeColor ?? '#808080'),
      alignment: Number(data.labelAlignment ?? 0),
      visibility: Number(data.labelVisibility ?? 2),
      margin: `${Number(data.labelMarginTop ?? 0)} ${Number(data.labelMarginRight ?? 0)} ${Number(data.labelMarginBottom ?? 0)} ${Number(data.labelMarginLeft ?? 0)}`,
    });
  }
  if (data.textDecoration !== undefined) set('textDecoration', data.textDecoration);
  if (data.maskPattern !== undefined || data.maskType !== undefined) {
    set('mask', data.maskType === 'none' || data.maskPattern === '' ? undefined : {
      pattern: String(data.maskPattern ?? ''),
      ...(data.maskPlaceholder === undefined || data.maskPlaceholder === '' || data.maskPlaceholder === '_' ? {} : { placeholder: String(data.maskPlaceholder) }),
      ...(data.maskExcludeLiteral === undefined ? {} : { excludeLiteral: !!data.maskExcludeLiteral }),
      ...(data.maskExcludePlaceholder === undefined ? {} : { excludePlaceholder: !!data.maskExcludePlaceholder }),
    });
  }
  if (data.borderPreset) {
    // Legacy single-key path kept for template-driven callers; the Border tab uses `border` below.
    const GC = d.gc;
    const lineStyles: Record<string, number> = { thin: 1, medium: 2, dashed: 3, dotted: 4, thick: 5, double: 6 };
    const line = data.borderPreset === 'none' ? null : new GC.Spread.Sheets.LineBorder(String(data.borderColor ?? '#000000'), Number(data.lineStyleValue ?? lineStyles[String(data.lineStyle)] ?? 1));
    const opts = data.borderPreset === 'outline' ? { outline: true } : data.borderPreset === 'inside' ? { inside: true } : { all: true };
    if (draft) {
      void opts;
      const keys = data.borderPreset === 'outline' ? ['borderTop', 'borderBottom', 'borderLeft', 'borderRight'] : ['borderTop', 'borderBottom', 'borderLeft', 'borderRight'];
      for (const key of keys) draft[key] = line ? { color: line.color, style: line.style } : undefined;
    } else for (const range of ranges) sheet.getRange(Math.max(0, range.row), Math.max(0, range.col), Math.max(1, range.rowCount), Math.max(1, range.colCount)).setBorder(line as GC.Spread.Sheets.LineBorder, opts);
  }
  if (data.border !== undefined) {
    // The Border tab's logical edges over the selection: outer edges go on the range rim,
    // hInside/vInside between cells — the exact per-cell pattern the trial writes (probed:
    // outline/inside over a 2x2 → per-cell borderTop/Bottom/Left/Right, never borderHorizontal).
    // Slot meanings: undefined = untouched (never written), null = cleared (empty line
    // border, style 0 — the trial's None writes these), object = apply this border.
    type Edge = { style: number; color: string } | null | undefined;
    const border = data.border as { edges?: Record<string, Edge>; corners?: number[]; radiusTouched?: boolean; radiusMode?: string };
    const edges = border.edges ?? {};
    const GC = d.gc;
    const make = (edge: Edge): GC.Spread.Sheets.LineBorder | undefined =>
      edge === undefined ? undefined : new GC.Spread.Sheets.LineBorder(String(edge?.color ?? '#000'), Number(edge?.style ?? 0) as GC.Spread.Sheets.LineStyle);
    if (draft) {
      // A style draft has no inside edges: the dialog's grid writes its four outer slots.
      for (const [slot, key] of [['top', 'borderTop'], ['bottom', 'borderBottom'], ['left', 'borderLeft'], ['right', 'borderRight'], ['diagonalUp', 'diagonalUp'], ['diagonalDown', 'diagonalDown']] as const) {
        const line = make(edges[slot]);
        if (line !== undefined) draft[key] = line;
      }
    } else for (const range of ranges) {
      const rows = range.row < 0 ? [-1] : Array.from({ length: Math.max(1, range.rowCount) }, (_, i) => Math.max(0, range.row) + i);
      const cols = range.col < 0 ? [-1] : Array.from({ length: Math.max(1, range.colCount) }, (_, i) => Math.max(0, range.col) + i);
      rows.forEach((row, ri) => cols.forEach((col, ci) => {
        internals(sheet)._setStyleProperty(row, col, 'borderTop', make(ri === 0 ? edges.top : edges.hInside));
        internals(sheet)._setStyleProperty(row, col, 'borderBottom', make(ri === rows.length - 1 ? edges.bottom : edges.hInside));
        internals(sheet)._setStyleProperty(row, col, 'borderLeft', make(ci === 0 ? edges.left : edges.vInside));
        internals(sheet)._setStyleProperty(row, col, 'borderRight', make(ci === cols.length - 1 ? edges.right : edges.vInside));
        internals(sheet)._setStyleProperty(row, col, 'diagonalUp', make(edges.diagonalUp));
        internals(sheet)._setStyleProperty(row, col, 'diagonalDown', make(edges.diagonalDown));
      }));
    }
    const corners = (border.corners ?? [0, 0, 0, 0]).map((v) => Math.max(0, Math.round(Number(v) || 0)));
    /* TASK 149 (ex/fc-border-radius tl/unlink-ok, official probes): in the default "Outer" mode the
     * trial stores the four corner values on the FOUR REGION CORNER CELLS, each only in the slot
     * facing that region corner ("5 0 0 0" at top-left, "0 0 0 5" at bottom-left — CSS order tl tr
     * br bl); untouched slots serialize as 0 and interior cells get no style at all. */
    const radiusTouched = border.radiusTouched === true || corners.some((v) => v > 0);
    if (draft || border.radiusMode === 'all' || ranges.some((range) => range.row < 0 || range.col < 0)) {
      if (corners.some((v) => v > 0)) set('borderRadius', `${corners[0]} ${corners[1]} ${corners[3]} ${corners[2]}`);
    } else if (radiusTouched && String(border.radiusMode ?? 'outer') === 'outer') {
      for (const range of ranges) {
        const r0 = Math.max(0, range.row), c0 = Math.max(0, range.col);
        const r1 = r0 + Math.max(1, range.rowCount) - 1, c1 = c0 + Math.max(1, range.colCount) - 1;
        for (const [row, col] of [[r0, c0], [r0, c1], [r1, c0], [r1, c1]] as const) {
          // dialog corner order: [top-left, top-right, bottom-left, bottom-right]; CSS order tl tr br bl.
          const value = [
            row === r0 && col === c0 ? corners[0] : 0,
            row === r0 && col === c1 ? corners[1] : 0,
            row === r1 && col === c1 ? corners[3] : 0,
            row === r1 && col === c0 ? corners[2] : 0,
          ].join(' ');
          internals(sheet)._setStyleProperty(row, col, 'borderRadius', value);
        }
      }
    }
  }
  if (data.fill !== undefined) {
    // Fill tab state: a pattern writes the IPatternFill record exactly like the trial
    // ({type, patternColor, backgroundColor}); otherwise the background token ('Accent 1',
    // '#FF0000', ...) or undefined for No Color. Inside a pattern the trial stores the
    // background as a resolved colour — theme names become lower-case hex ('Accent 2' ->
    // '#ed7d31'), hex tokens pass through unchanged (probed .probe/t43/official-writes.json).
    const fill = data.fill as { bg?: string | null; patternColor?: string; patternType?: number; gradient?: Record<string, unknown> };
    if (fill.patternType) {
      const bg = fill.bg ?? '';
      const schemes = d.gc.Spread.Sheets.ThemeColors;
      const resolved = bg && !/^#/i.test(bg) ? (schemes.Office.getColor(bg) ?? bg) : bg;
      set('backColor', { type: Number(fill.patternType), patternColor: fill.patternColor ?? '', backgroundColor: resolved });
    } else if (fill.gradient) {
      // TASK 111: the Fill Effect dialog stores the trial's gradient object
      // ({degree, stops} or {stops, type:'path', ...}) with resolved hex stops.
      set('backColor', { ...fill.gradient });
    } else if (fill.bg !== undefined) set('backColor', fill.bg === null ? undefined : String(fill.bg));
  }
}

export function applyFormatPainter(d: Designer): void {
  const sheet = activeSheet(d);
  const source = d._formatPainterStyle;
  if (!source) return;
  const range = activeRanges(sheet)[0];
  if (!range) return;
  const r = Math.max(0, range.row), c = Math.max(0, range.col);
  const rc = range.rowCount < 0 ? sheet.getRowCount() : range.rowCount;
  const cc = range.colCount < 0 ? sheet.getColumnCount() : range.colCount;
  for (let row = r; row < r + rc; row++) for (let col = c; col < c + cc; col++) styleWriter(sheet).setStyleRecord(row, col, source.clone ? source.clone() : { ...source });
}
