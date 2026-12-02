/**
 * TASK 112 item 3 — the Excel-for-Windows clipboard.
 *
 * Excel copies a selection as `text/plain` (tab separated values) *and* `text/html`: a `<table>`
 * whose cells carry the cell format in an `mso-number-format` CSS declaration (defined per class
 * in the sheet's `<style id="WorkbookStyles">` block), the font/colour/alignment in ordinary CSS,
 * merges as `colspan`/`rowspan` plus a continuation `<td style='mso-data-placement:same-cell'>`,
 * and dates/numbers as their *displayed* text (`x:num` holds the raw serial, Excel's own display
 * string is the element text).
 *
 * Everything below was measured black-box on the official trial (`.probe/t112` clipboard scans,
 * `apps/designer-compare` `?side=official&platform=win`, en-US locale, dpr 1):
 *  - the value comes from the DISPLAYED text, never from `x:num` (`x:num="9876.543"` + `$9,876.54`
 *    stores 9876.54);
 *  - `colspan`/`rowspan` become real merged ranges again (measured `[[8,0,1,2],[13,0,2,1]]` for a
 *    two-column header and a two-row cell); the anchor keeps the value, the covered positions keep
 *    only the style — which is also where the `<td style='mso-data-placement:same-cell'>` fillers
 *    Excel writes land, one grid position AFTER the merged area;
 *  - the grid walk honours `colspan`/`rowspan` (a continuation `<td>` lands AFTER the colspan, a
 *    `rowspan` covers the rows below), so the pasted rectangle can be wider than the visible data;
 *  - every grid position gets a style with `wordWrap: true` and `vAlign: middle`, and an explicit
 *    9pt (= 12px) font: the family from the cell's CSS class when it has one, otherwise the
 *    component default `'Segoe UI', Helvetica, Verdana, sans-serif`;
 *  - text values are re-typed on paste (the "auto formatter"): `1,234` → 1234 `#,##0`,
 *    `1,234.50` → 1234.5 `#,##0.00`, `12.50%` → 0.125 `0.00%`, `$9,876.54` → 9876.54
 *    `$#,##0.00;[Red]($#,##0.00)`, `($1,234.56)` → -1234.56 `#,##0.00`, `1e5` → 100000 `0.00E+00`,
 *    `12/31/2024` → date `M/d/yyyy`, `12/31/2024 3:45 PM` → `M/d/yyyy h:mm`, `3:45 PM` → `h:mm tt`,
 *    `10-5` → 5 Oct of the current year `d-mmm`, while `1.234,56`, `1.234.567`, `5/12`, `@foo` and
 *    plain words stay text; a leading `+`/`-` makes the text a FORMULA (`-42.5` → formula `-42.5`).
 *  - `mso-number-format` from the clipboard wins over the auto-detected pattern.
 */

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

/** The trial's paste font size (9 pt = 12 px) and the family it falls back to when the HTML has none. */
const PASTE_FONT_SIZE = '12';
const PASTE_FONT_FAMILY = "'Segoe UI', Helvetica, Verdana, sans-serif";
/**
 * TASK 136 (battery ui-excel-paste): the fallback when the pasted document has no `<style>` block.
 * TASK 142 (battery key ui-excel-paste, Firefox): the trial reads it from the ENGINE — Chromium
 * answers `'Times New Roman'`, Firefox `serif` (the generic name, unquoted) — so measure the
 * document's default font instead of hard-coding Chromium's answer.
 */
/**
 * The engine default family, shaped the way the trial writes it: quotes only when the name has
 * spaces (Chromium `Times New Roman` → `'Times New Roman'`, Firefox `serif` stays bare).
 * Probed per call (pastes are rare; unit tests can stub `getComputedStyle` per test).
 */
function pasteFontBrowserDefault(): string {
  let family = PASTE_FONT_BROWSER_DEFAULT_FALLBACK;
  try {
    const probe = document.createElement('span');
    probe.style.display = 'none';
    // `font: initial` escapes the app stylesheet's font-family and lands on the engine default.
    probe.style.font = 'initial';
    probe.textContent = ' ';
    document.body.appendChild(probe);
    const f = getComputedStyle(probe).fontFamily;
    probe.remove();
    const first = (f ?? '').split(',')[0]?.trim();
    if (first) family = first;
  } catch { /* non-DOM environment: keep the fallback */ }
  const bare = family.replace(/^['"]|['"]$/g, '');
  return /\s/.test(bare) ? `'${bare}'` : bare;
}
const PASTE_FONT_BROWSER_DEFAULT_FALLBACK = "'Times New Roman'";

/** A decoded style while it is still being assembled (the px size is folded into `font` later). */
type DraftStyle = PastedCellStyle & { family?: string; sizePx?: string };

/** CSS class rules of the pasted document, `.xl66 { … }` → `{ xl66: {…} }`. */
type RuleMap = Map<string, DraftStyle>;

const NAMED_COLORS: Record<string, string> = {
  black: '#000000', silver: '#c0c0c0', gray: '#808080', grey: '#808080', white: '#ffffff',
  maroon: '#800000', red: '#ff0000', purple: '#800080', fuchsia: '#ff00ff', green: '#008000',
  lime: '#00ff00', olive: '#808000', yellow: '#ffff00', navy: '#000080', blue: '#0000ff',
  teal: '#008080', aqua: '#00ffff',
};

/**
 * A CSS colour becomes `rgb(r, g, b)` — measured on the trial, which stores `color:red` as
 * `rgb(255, 0, 0)` and `background:#00ff00` as `rgb(0, 255, 0)`. A `<font color=…>` ATTRIBUTE is
 * different: the trial keeps its text verbatim (`#ff0000` stays `#ff0000`), see `fontTagColor`.
 */
function toRgb(value: string): string {
  const text = value.trim().toLowerCase();
  const named = NAMED_COLORS[text];
  const hex = (named ?? text).match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (hex) {
    const digits = hex[1].length === 3 ? hex[1].split('').map(d => d + d).join('') : hex[1];
    return `rgb(${parseInt(digits.slice(0, 2), 16)}, ${parseInt(digits.slice(2, 4), 16)}, ${parseInt(digits.slice(4, 6), 16)})`;
  }
  const rgb = text.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1].split(',').map(part => Number(part.trim()));
    if (parts.length >= 3 && parts.slice(0, 3).every(part => Number.isFinite(part))) return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
  }
  return text;
}

/** pt → px (Excel writes `font-size:11.0pt`, the component stores px: 11 pt → 14.6667px). */
function toPx(value: string): string {
  const pt = /^(-?[\d.]+)pt$/i.exec(value.trim());
  if (pt) return String(Math.round((Number(pt[1]) * 96) / 72 * 1e4) / 1e4);
  const px = /^(-?[\d.]+)px$/i.exec(value.trim());
  if (px) return px[1];
  return value.trim();
}

/** `mso-number-format:"\$"\#,##0\.00` → `"$"#,##0.00` (backslash escapes are Excel's only noise). */
function unescapeFormat(value: string): string {
  const text = value.trim();
  const quoted = /^"([^"]*)"$/.exec(text); // a whole-value quote is the CSS string delimiter, not part of the format
  return (quoted ? quoted[1] : text).replace(/\\(.)/g, '$1');
}

/**
 * TASK 156 item 6 (`.probe/t156/mso.mjs`, real-clipboard paste into the trial): Excel writes
 * some number formats by NAME into `mso-number-format`. The trial maps exactly this set to the
 * en-US patterns shown; every other name (`General`, `Number`, `Currency`, `Accounting`, `Date`,
 * `Long Date`) is stored VERBATIM as the formatter string — the trial shows that literal quirk
 * too, so we keep it instead of inventing our own mapping.
 */
const MSO_NAMED_FORMATS: Record<string, string> = {
  'Medium Date': 'd-mmm-yy',
  'Short Date': 'm/d/yyyy',
  'Long Time': 'h:mm:ss AM/PM',
  'Medium Time': 'h:mm AM/PM',
  'Short Time': 'hh:mm',
  'Percent': '0.00%',
  'Fixed': '0.00',
  'Standard': '#,##0.00',
  'Scientific': '0.00E+00',
};

/** Apply one `a:b;c:d` declaration list onto a style object. */
function applyDeclarations(style: DraftStyle, declarations: string, flavor = false): void {
  for (const part of declarations.split(';')) {
    const at = part.indexOf(':');
    if (at < 1) continue;
    const name = part.slice(0, at).trim().toLowerCase();
    const value = part.slice(at + 1).trim();
    if (!value) continue;
    switch (name) {
      case 'mso-number-format': {
        const format = unescapeFormat(value);
        style.formatter = MSO_NAMED_FORMATS[format] ?? format;
        break;
      }
      case 'font': {
        // The trial writes its own copy as `font: bold 9pt Calibri` — the shorthand has to come
        // apart into the same pieces a long-hand declaration fills.
        let rest = ` ${value.trim()} `;
        if (/\bitalic\b|\boblique\b/i.test(rest)) style.fontStyle = 'italic';
        rest = rest.replace(/\b(italic|oblique)\b/gi, ' ');
        if (/\bbold\b|\bbolder\b|\b[789]00\b/i.test(rest)) style.fontWeight = '700';
        else if (/\bnormal\b|\b[1-6]00\b/.test(rest)) style.fontWeight = undefined;
        rest = rest.replace(/\b(bold|bolder|normal|[1-9]00)\b/g, ' ');
        const size = /(-?[\d.]+(?:pt|px))/i.exec(rest);
        if (size) { style.sizePx = toPx(size[1]); rest = rest.replace(size[1], ' '); }
        const family = rest.replace(/\s+/g, ' ').trim();
        if (family) style.family = family;
        break;
      }
      case 'font-family': style.family = value.replaceAll(/^['"]+|['"]+$/g, ''); break;
      case 'font-size': style.sizePx = toPx(value); break;
      case 'font-weight': if (/^(bold|700|800|900)$/i.test(value)) style.fontWeight = '700'; else if (/^(normal|100|200|300|400|500|600)$/i.test(value)) style.fontWeight = undefined; break;
      case 'font-style': style.fontStyle = /italic|oblique/i.test(value) ? 'italic' : undefined; break;
      case 'text-decoration': if (/underline/i.test(value)) style.textDecoration = 1; break;
      case 'color': style.foreColor = toRgb(value); break;
      case 'background': case 'background-color': style.backColor = toRgb(value); break;
      case 'text-align':
        style.hAlign = /^left$/i.test(value) ? 0 : /^center$/i.test(value) ? 1 : /^right$/i.test(value) ? 2 : /^justify$/i.test(value) ? 6 : undefined;
        break;
      case 'vertical-align':
        style.vAlign = /^top$/i.test(value) ? 0 : /^(middle|center|absmiddle)$/i.test(value) ? 1 : /^bottom$/i.test(value) ? 2 : undefined;
        break;
      case 'white-space':
        // `white-space:nowrap` (the trial's own copy writes it) keeps the cell unwrapped; anything
        // else wraps, which is what the trial stores for a plain Excel table cell. In the trial's
        // own flavour (TASK 136, battery ui-comment-date-copy) the declaration is recorded but
        // never becomes a wordWrap in the paste.
        style.wrapDeclared = true;
        if (/nowrap/i.test(value)) style.wordWrap = flavor ? undefined : false;
        else if (/normal|pre|break/i.test(value)) style.wordWrap = true;
        break;
      default: break;
    }
  }
}

/** CSS of the pasted document → class rules (`.xl66 { … }`) and element rules (`td { … }`). */
function styleRules(doc: Document, flavor: boolean): { classes: RuleMap; elements: Map<string, DraftStyle> } {
  const rules: RuleMap = new Map();
  const elements = new Map<string, DraftStyle>();
  for (const style of doc.querySelectorAll('style')) {
    const css = style.textContent ?? '';
    for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const declarations = match[2];
      for (const selector of match[1].split(',')) {
        const trimmed = selector.trim();
        const name = trimmed.replace(/^\./, '');
        if (!/^[\w-]+$/.test(name)) continue; // composite/pseudo selectors carry nothing we support
        const draft = {} as DraftStyle;
        applyDeclarations(draft, declarations, flavor);
        if (trimmed.startsWith('.')) {
          rules.set(name, Object.assign(rules.get(name) ?? {}, draft));
        } else {
          // TASK 156 item 6 (`.probe/t156/ui-paste.mjs`): the trial applies the document's `td {}`
          // element rule to every cell — the font (11pt Calibri) arrives from there, while its
          // unquoted `mso-number-format:General` does NOT become a formatter (measured: a td-rule
          // cell keeps an empty formatter).
          delete draft.formatter;
          const key = name.toLowerCase();
          elements.set(key, Object.assign(elements.get(key) ?? {}, draft));
        }
      }
    }
  }
  return { classes: rules, elements };
}

/** Text of a `<td>` with `<br>` line breaks kept (Excel writes them for wrapped text). */
function cellText(cell: Element): string {
  let text = '';
  const walk = (node: Node): void => {
    if (node.nodeType === 3) text += node.textContent ?? '';
    else if (node.nodeName === 'BR') text += '\n';
    else node.childNodes.forEach(walk);
  };
  cell.childNodes.forEach(walk);
  return text.replace(/\r\n?/g, '\n');
}

/**
 * The `<font color="#ff0000">` Excel writes for a coloured run wins over the cell's own colour.
 * Its text goes in VERBATIM (measured: `foreColor: "#ff0000"`, not normalised like a CSS colour).
 */
function fontTagColor(cell: Element): string | undefined {
  for (const font of cell.querySelectorAll('font[color]')) {
    const color = font.getAttribute('color');
    if (color) return color.trim();
  }
  return undefined;
}

/**
 * Parse the `text/html` Excel put on the clipboard into the grid the trial pastes: one entry per
 * grid position (values only on the anchor of a merge, styles everywhere), `null` when the document
 * holds no table.
 */
export function parseExcelHtml(html: string): PastedCell[][] | null {
  if (!/<table[\s>]/i.test(html)) return null;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const rows = [...doc.querySelectorAll('table tr')];
  if (!rows.length) return null;
  // TASK 136 (battery key ui-comment-date-copy): the trial recognises its OWN clipboard payload
  // (`gc-sjs-clipboard="true"`) — for it the `white-space` declarations are not carried as wordWrap.
  const flavor = !!doc.querySelector('table[gc-sjs-clipboard]');
  const { classes: rules, elements: elementRules } = styleRules(doc, flavor);
  // TASK 136 (battery key ui-excel-paste, `.probe/t136/batt3-official.json`): when the pasted HTML
  // carries NO `<style>` block at all, the trial reads the cells' font from the browser default —
  // 16 px 'Times New Roman' — not from its own 12 px 'Segoe UI' default (which applies when the
  // document has a style block, measured in TASK 112 `.probe/t112`).
  const pasteDefault = doc.querySelector('style')
    ? { size: PASTE_FONT_SIZE, family: PASTE_FONT_FAMILY }
    : { size: '16', family: pasteFontBrowserDefault() };
  // Which columns a `rowspan` still covers, and the style of the cell that covers them (the trial
  // gives a covered position the ANCHOR's style, without a value).
  const pending = new Map<number, { rows: number; style?: PastedCellStyle }>();
  const grid: PastedCell[][] = [];
  let width = 0;
  for (let index = 0; index < rows.length; index++) {
    const line: PastedCell[] = [];
    const put = (col: number, cell: PastedCell): void => {
      while (line.length < col) line.push({ text: null });
      line[col] = cell;
    };
    let col = 0;
    for (const td of [...rows[index].querySelectorAll('td,th')]) {
      while (pending.get(col)) { // covered by a rowspan from an earlier row: style only
        const owner = pending.get(col)!;
        put(col, { text: null, style: owner.style });
        if (owner.rows > 1) pending.set(col, { rows: owner.rows - 1, style: owner.style });
        else pending.delete(col);
        col++;
      }
      const span = Math.max(1, Math.min(16384, Number(td.getAttribute('colspan') ?? 1) || 1));
      const spanRows = Math.max(1, Math.min(1048576, Number(td.getAttribute('rowspan') ?? 1) || 1));
      const draft = {} as DraftStyle;
      // Element rule first (the trial merges the `td {}` font under everything), then the cell's
      // classes, then the inline `style` attribute.
      const base = elementRules.get(td.tagName === 'TH' ? 'th' : 'td');
      if (base) Object.assign(draft, base);
      for (const name of String(td.getAttribute('class') ?? '').split(/\s+/)) {
        const rule = rules.get(name);
        if (rule) Object.assign(draft, rule);
      }
      applyDeclarations(draft, td.getAttribute('style') ?? '', flavor);
      const color = fontTagColor(td);
      if (color) draft.foreColor = color;
      // The trial writes an explicit font on every pasted cell: its size, the family from the
      // HTML when it has one, the document default otherwise (see `pasteDefault` above).
      draft.font = [draft.fontWeight === '700' ? '700' : '', draft.fontStyle ?? '', `${draft.sizePx ?? pasteDefault.size}px`, draft.family ?? pasteDefault.family]
        .filter(Boolean).join(' ');
      const style = { ...draft } as PastedCellStyle & Partial<DraftStyle>;
      delete style.family;
      delete style.sizePx;
      const text = cellText(td);
      // Excel marks the cells covered by a merge with `mso-data-placement:same-cell`: never a value.
      const sameCell = /mso-data-placement\s*:\s*same-cell/i.test(td.getAttribute('style') ?? '');
      put(col, { text: sameCell || !text ? null : text, style, ...(span > 1 || spanRows > 1 ? { span: { rowCount: spanRows, colCount: span } } : {}) });
      for (let c = col + 1; c < col + span; c++) put(c, { text: null, style });
      if (spanRows > 1) for (let c = col; c < col + span; c++) pending.set(c, { rows: spanRows - 1, style });
      col += span;
    }
    // Trailing rowspan coverage (a merged cell wider than the row's own cells).
    while (pending.get(col)) {
      const owner = pending.get(col)!;
      put(col, { text: null, style: owner.style });
      if (owner.rows > 1) pending.set(col, { rows: owner.rows - 1, style: owner.style });
      else pending.delete(col);
      col++;
    }
    width = Math.max(width, line.length);
    grid.push(line);
  }
  for (const line of grid) while (line.length < width) line.push({ text: null });
  return grid;
}

const GROUPED = /^[+-]?\$?\d{1,3}(?:,\d{3})+(?:\.\d+)?%?$/;
const PLAIN = /^[+-]?(?:\d+(\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?%?$/;
const CURRENCY = /^[+-]?\$\d[\d,]*(?:\.\d+)?$/;
const PARENTHESIZED = /^\(\s*\$?\s*(\d[\d,]*(?:\.\d+)?)\s*\)$/;
const SCIENTIFIC = /^[+-]?\d+(?:\.\d+)?[eE][+-]?\d+$/;
const PERCENT = /^[+-]?(?:\d+(\.\d+)?|\.\d+)%$/;
const DATE_MDY = /^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([AP]M))?)?$/i;
const DATE_MD = /^(\d{1,2})-(\d{1,2})$/;
const TIME = /^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([AP]M))?$/i;

/** `3:45 PM` → the fraction of a day the trial stores (the time sits on the epoch day 1899-12-30). */
function timeFraction(text: string): number | undefined {
  const match = TIME.exec(text.trim());
  if (!match) return undefined;
  let hour = Number(match[1]);
  const minute = Number(match[2]), second = Number(match[3] ?? 0), meridiem = match[4]?.toUpperCase();
  if (meridiem) {
    if (hour < 1 || hour > 12) return undefined;
    hour = (hour % 12) + (meridiem === 'PM' ? 12 : 0);
  }
  if (hour > 23 || minute > 59 || second > 59) return undefined;
  return (hour * 3600 + minute * 60 + second) / 86400;
}

/** The decimals a number text carries (`1,234.5` → 1, `1,234` → 0). */
function decimals(text: string): number {
  const dot = /(\d*)\.(\d+)$/.exec(text.replace(/,/g, ''));
  return dot ? dot[2].length : 0;
}

/** Grouped-number pattern: `#,##0`, with `.00` whenever the text has decimals (trial-measured). */
function groupedFormat(text: string, percent: boolean, currency: boolean): string {
  const body = percent ? '0.00%' : currency ? '$#,##0.00;[Red]($#,##0.00)' : decimals(text) > 0 ? '#,##0.00' : '#,##0';
  return body;
}

/**
 * Re-type one pasted text the way the trial does on paste (values, number formats, the
 * leading-sign formula rule). `undefined` hands the text back to the ordinary edit parser.
 */
export function detectPastedText(text: string): PastedValue | undefined {
  const value = text.trim();
  if (!value) return undefined;
  // A leading + or - makes it a formula for the trial (measured: `-42.5` stores formula `-42.5`).
  if (/^[+-](?=[\d.])/.test(value) && PLAIN.test(value.replace(/\s/g, ''))) return { value: Number(value), formula: value };
  if (SCIENTIFIC.test(value)) return { value: Number(value), formatter: '0.00E+00' };
  const negative = PARENTHESIZED.exec(value);
  if (negative) return { value: -Number(negative[1].replace(/,/g, '')), formatter: groupedFormat(negative[1], false, false) };
  if (CURRENCY.test(value)) {
    const sign = value.startsWith('-') ? -1 : 1;
    return { value: sign * Number(value.replace(/[+-]?\$/, '').replace(/,/g, '')), formatter: groupedFormat(value, false, true) };
  }
  if (PERCENT.test(value)) {
    const number = Number(value.replace(/%$/, ''));
    if (Number.isFinite(number)) return { value: number / 100, formatter: groupedFormat(value, true, false) };
  }
  if (GROUPED.test(value)) {
    const percent = value.endsWith('%');
    const number = Number(value.replace(/[$,%]/g, ''));
    if (!Number.isFinite(number)) return undefined;
    return percent ? { value: number / 100, formatter: groupedFormat(value, true, false) } : { value: number, formatter: groupedFormat(value, false, value.startsWith('$')) };
  }
  if (PLAIN.test(value) && !/[eE%]$/.test(value)) {
    const number = Number(value);
    if (Number.isFinite(number)) return { value: number, formatter: '' };
  }
  const date = DATE_MDY.exec(value);
  if (date) {
    const month = Number(date[1]), day = Number(date[2]);
    let year = Number(date[3]);
    if (year < 100) year += year < 30 ? 2000 : 1900;
    if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
    const hour = date[4] === undefined ? 0 : Number(date[4]) % 12 + (/pm$/i.test(date[7] ?? '') ? 12 : 0);
    const stamp = new Date(year, month - 1, day, hour, Number(date[5] ?? 0), Number(date[6] ?? 0));
    if (stamp.getMonth() !== month - 1 || stamp.getDate() !== day) return undefined;
    // Measured: the trial caches `M/d/yyyy h:mm` for `12/31/2024 3:45 PM` (no `tt`), unlike the
    // time-only case, which keeps the meridiem (`h:mm tt`).
    const time = date[4] === undefined ? '' : date[6] !== undefined ? 'h:mm:ss' : 'h:mm';
    return { value: stamp, formatter: time ? `M/d/yyyy ${time}` : 'M/d/yyyy' };
  }
  const shortDate = DATE_MD.exec(value);
  if (shortDate) { // `10-5` is 5 October of the current year for the trial (en-US m-d)
    const month = Number(shortDate[1]), day = Number(shortDate[2]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
    const year = new Date().getFullYear();
    const stamp = new Date(year, month - 1, day);
    if (stamp.getMonth() !== month - 1) return undefined;
    return { value: stamp, formatter: 'd-mmm' };
  }
  const clock = timeFraction(value);
  if (clock !== undefined && /[APap][Mm]$/.test(value)) {
    const seconds = Math.round(clock * 86400);
    // Built here, not through the shared editor parser: the trial stores `3:45 PM` as the serial
    // 0.65625, i.e. the time lands on the epoch DAY itself (1899-12-30 — TASK 115 re-measured the
    // trial's epoch: serial 1 = 1899-12-31, serial 0.5 = 1899-12-30 12:00). `dateToSerial` turns
    // exactly this civil instant into that serial. (TASK 112 measured the same 0.65625; the day
    // moved when the epoch was corrected, the trial's reported value did not.)
    return {
      value: new Date(1899, 11, 30, Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60),
      formatter: /:\d{2}:\d{2}/.test(value) ? 'h:mm:ss tt' : 'h:mm tt',
    };
  }
  // Number-shaped text the strict en-US rules reject (`1.234,56`, `1.234.567`) stays TEXT on the trial.
  if (/^[+-]?[\d$,.]+$/.test(value) && !/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value)) return { value: text, formatter: '' };
  return undefined;
}
