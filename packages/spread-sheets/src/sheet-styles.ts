/**
 * Style, cell-type, validator and per-cell extras API of `Worksheet`:
 * `getStyle`/`setStyle`/`getActualStyle` cascade, named-style resolution,
 * formatter/cell-type/data-validator accessors and the tag/default-value/
 * binding-path/alt-text cell extras. Bodies moved out of `worksheet.ts`
 * unchanged (`this` renamed to the `sheet` parameter); the class keeps thin
 * delegating methods.
 */
import { asRecord } from './object-access.js';
import { GC } from './generated/enums.js';
import { LineBorder, Range, Style, composeFont, getFont, recomposeFont } from './primitives.js';
import { resolveThemeColor, splitThemeName, themeFromValue } from './themes.js';
import { applyFormatter, GeneralFormatter } from './formatter.js';
import { cellTypeFromJSON, defaultCellType } from './features/cell-types.js';
import { DefaultDataValidator } from './features/data-validation.js';
import { coordinate, subtractRange, outOfBounds, _worksheetDataChanged } from './sheet-common.js';
import type { JsonRecord } from './serialization.js';
import type { Worksheet } from './worksheet.js';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

/** TASK 134: depth counter >0 while a core-internal command implementation runs;
 *  those write merged plain style records (see the `setStyle` guard). */
let lenientStyleWrites = 0;
export function lenientStyleWriteScope<T>(fn: () => T): T {
  lenientStyleWrites++;
  try {
    return fn();
  } finally {
    lenientStyleWrites--;
  }
}

export function getStyle(sheet: Worksheet, row: number, col: number, area = VIEW): Style | null {
    coordinate(row, true);
    coordinate(col, true);
    if (row === -1 && col === -1) return sheet.getDefaultStyle(area);
    const data = sheet.areas.get(area);
    const style =
      row === -1 && col === -1
        ? data?.defaultStyle
        : row === -1
          ? data?.colStyles.get(col)
          : col === -1
            ? data?.rowStyles.get(row)
            : sheet.cell(row, col, area)?.style;
    if (typeof style === 'string') {
      // The trial resolves a named-style reference to the style itself: the returned Style
      // carries the named style's assigned members plus its `name`/`parentName` (TASK 46 probe).
      let named: Style | undefined = sheet.getNamedStyle(style);
      if (!named) {
        try { named = sheet.parent?.getNamedStyle(style); } catch { named = undefined; }
      }
      // TASK 134 battery 3 (`batt3.namedRemove`, official probe `namedRemove`): once the named
      // style is gone the reference resolves to NO style — `getStyle` answers null (while
      // `getStyleName` keeps reporting the raw reference). The trial does not synthesize a
      // dangling child style.
      if (!named) return null;
      const copy = Object.assign(new Style(), named);
      // TASK 79: `font` lives on the prototype, so Object.entries above misses it — carry the
      // exact composed/raw shorthand through the setter (last, so the parsed parts re-check).
      const namedFont = getFont(named);
      if (namedFont !== undefined) copy.font = namedFont;
      return copy;
    }
    return style ?? null;
}

export function setStyle(sheet: Worksheet, row: number, col: number, style: Style | null, area = VIEW): void {
    coordinate(row, true);
    coordinate(col, true);
    // TASK 134 (`A.setStyle_plain`): the trial IGNORES a value that is not a `Style`
    // instance (a plain record leaves the cell answering no style at all). Internal
    // writers either construct `new Style()` (the Designer uses `setStyleRecord`) or
    // run inside `lenientStyleWriteScope` (the core's own command implementations).
    if (style === undefined || (style !== null && !(style instanceof Style) && !lenientStyleWrites)) return;
    const data = sheet.area(area),
      old = sheet.getStyle(row, col, area);
    if (row === -1 && col === -1) {
      data.defaultStyle = style ?? new Style();
      delete data.omitDefaultNode; // TASK 139: writing the default node brings it back into the JSON
    } else if (row === -1 || col === -1) {
      const map = row === -1 ? data.colStyles : data.rowStyles,
        index = row === -1 ? col : row;
      if (style) map.set(index, style);
      else map.delete(index);
    } else {
      if (style) {
        // TASK 79: create the cell record already holding the style — a `{}` plus a
        // later `cell.style =` add allocates a slackened backing store and an extra
        // map transition per styled cell (the 100k-styles benchmark profiled it).
        const store = area === VIEW && sheet.viewAreaCache ? sheet.viewAreaCache.cells : data.cells;
        const cell = store.get(row, col);
        if (cell) cell.style = style;
        else store.set(row, col, { style });
      } else {
        const cell = sheet.ensure(row, col, area);
        delete cell.style;
        sheet.prune(row, col, area);
      }
    }
    // TASK 134 battery 6 (`batt6.setStyle`): the trial announces the style write with a
    // `WorksheetDataChanged` of type `style` before the `CellChanged`.
    _worksheetDataChanged(sheet, 'style');
    sheet.changed(row, col, area, '[styleinfo]', old ?? undefined, style ?? undefined);
}

export function getDefaultStyle(sheet: Worksheet, area = VIEW): Style {
    const style = sheet.area(area).defaultStyle;
    for (const [key, value] of Object.entries({ hAlign: 3, vAlign: 0, imeMode: 1 }))
      if (style[key] === undefined)
        Object.defineProperty(style, key, {
          configurable: true,
          enumerable: false,
          get: () => value,
          set(next: unknown) {
            Object.defineProperty(this, key, {
              value: next,
              writable: true,
              enumerable: true,
              configurable: true,
            });
          },
        });
    return style;
}

export function setDefaultStyle(sheet: Worksheet, style: Style, area = VIEW): void {
    sheet.setStyle(-1, -1, style, area);
}

/** `true` when a resolved style colour value is a theme slot display name; the
 *  cheap prefix guard keeps the hot `getActualStyle` path free of regex work for
 *  ordinary colours (TASK 105). */
function _themeTokenName(value: unknown): value is string {
  return typeof value === 'string' && /^(accent|text|background|hyperlink|followed)/i.test(value) && splitThemeName(value) !== null;
}

export function getActualStyle(sheet: Worksheet, row: number, col: number, area = VIEW, _sheetStyleOnly = false): Style {    const data = sheet.area(area);
    // The trial centres header labels: its header areas resolve to hAlign/vAlign center.
    const header = area === SheetArea.rowHeader || area === SheetArea.colHeader;
    const result = Object.assign(new Style(), {
      hAlign: header ? 1 : 3,
      vAlign: header ? 1 : 0,
      // TASK 90 round 2 (`.probe/t90/rangefont-r1.json` / `rangefont2-r1.json`, measured): the
      // trial's workbook CONSTRUCTOR option `font` (not in the contract options interfaces) is
      // stored but never participates in style resolution - with `{font:'bold 16px Arial'}` its
      // getActualStyle(0,0).font is still `14.6667px Calibri` (theme body font, themeFont 'Body').
      font: '14.6667px Calibri',
      themeFont: 'Body',
      locked: true,
      hidden: false,
      imeMode: 1,
    });
    const resolve = (style: Style | string | undefined, seen = new Set<string>()): JsonRecord => {
      if (!style) return {};
      const parentName =
        typeof style === 'string'
          ? style
          : typeof style.parentName === 'string'
            ? style.parentName
            : undefined;
      let parent: JsonRecord = {};
      if (parentName && !seen.has(parentName.toLowerCase())) {
        seen.add(parentName.toLowerCase());
        parent = resolve(sheet.getNamedStyle(parentName) ?? sheet.parent?.getNamedStyle(parentName), seen);
      }
      if (typeof style === 'string') return { ...parent };
      // `font` is a prototype accessor (TASK 79), invisible to Object.entries: read it through
      // `getFont` and merge the PARTS it parses into, so the cascade merges font parts and the
      // recomposition at the end of `getActualStyle` reports the shorthand the merged parts make.
      // TASK 90 (`.probe/t90/parse-r1.json`): the trial's actual style does exactly this — a cell
      // holding `font:'18pt'` resolves to `18pt Calibri` (family from the sheet default),
      // `font:'bold'` to `bold 14.6667px Calibri`, and a resolved style never reports a shorthand
      // without a size or a family. Copying the source shorthand over the resolved long-hands (the
      // pre-TASK 90 code) produced fragments like `12pt` / `bold`, and handing one to the canvas is
      // an invalid `font` value Chromium ignores: the cell is drawn in the previous font.
      const font = getFont(style);
      /* TASK 149b (reconciles TASK 90 and TASK 149, live official probes on BOTH paths): a style's
       * long-hand members are what the cascade merges. A stored `font` shorthand has already been
       * parsed into those members when it was set (TASK 79), so the merge below needs no re-parse
       * (TASK 90 `font:'18pt'` -> own `fontSize:'18pt'`, family completes from the default ->
       * `18pt Calibri`, `font:'Georgia'` -> `14.6667px Georgia`). What must pass through VERBATIM
       * is a font value the members cannot express — an unparseable/garbage string or a residual
       * shorthand (TASK 144) — the composition of the long-hands (`getFont`) differs from it then.
       * Re-parsing the COMPOSITION of a long-hand-only style (the pre-TASK 149 code, exposed once
       * the keyword classifier became case-insensitive) materialized phantom members: the trial's
       * actual style for `fontStyle:"Bold Italic"` reports `fontStyle:"Bold Italic"` and NO
       * `fontWeight` (ex/fc-font-style-bolditalic-ok). */
      const composed = composeFont(style);
      const rawFont = font !== undefined && font !== composed ? font : undefined;
      const own: JsonRecord = {};
      for (const [key, value] of Object.entries(style)) {
        // TASK 138 (`e-type-*-commit`): the typed value's automatic-format cache is NOT part of the
        // resolved style — the trial's `getActualStyle()` carries no `autoFormatter` (live probe:
        // `undefined`); only the cell's text/paint path uses it.
        if (value === undefined || key === 'font' || key === 'autoFormatter' || key === '_autoFormatter') continue;
        own[key] = value;
      }
      if (rawFont !== undefined) own.font = rawFont; // a value the members cannot express stays verbatim
      const merged = { ...parent, ...own };
      // TASK 136 (battery key ui-comment-date-copy): the trial's AutoFormatter cell slot carries
      // the effective number format (`formatCached`) without a `formatter` on the style — resolve
      // it into the cascade so getFormatter/getText see it, but never write it back as a formatter.
      // Only the PASTE slot (`autoFormatter`) resolves; the typed-value cache (`_autoFormatter`,
      // TASK 138) stays out of getFormatter like the trial. Both keys stay out of the actual style.
      const auto = (style as { autoFormatter?: unknown }).autoFormatter as { formatCached?: unknown } | undefined;
      if (merged.formatter === undefined && auto && typeof auto === 'object' && typeof auto.formatCached === 'string')
        merged.formatter = auto.formatCached;
      return merged;
    };
    const levels: JsonRecord[] = [];
    for (const style of [data.defaultStyle, data.colStyles.get(col), data.rowStyles.get(row)]) levels.push(resolve(style));
    if (area === VIEW && row >= 0 && col >= 0 && sheet.tables._hasAny()) {
      const tableStyle = sheet._tableStyleAt(row, col);
      if (tableStyle) levels.push(resolve(tableStyle));
    }
    // TASK 115 (official trial probe, `.probe/t115` dump off-fmt): a number-format section
    // colour (`…;[Red](#,##0.00)` on a negative value) resolves as a cascade level —
    // `getActualStyle(0,4).foreColor === 'Red'` — with the raw colour token verbatim.
    // It sits ABOVE the inherited levels (table style included) but BELOW the cell's own
    // style, so an explicit `foreColor` on the cell still wins (Excel semantics).
    const cellStyleLevel = resolve(sheet.cell(row, col, area)?.style);
    // TASK 115: colour captured from the number-format section; applied when the cell
    // itself carries no real colour (undefined OR the explicit-auto `null` marker).
    let formatSectionColor: string | undefined;
    if (area === VIEW && row >= 0 && col >= 0) {
      const value = sheet.getValue(row, col);
      if (typeof value === 'number' || value instanceof Date) {
        // Read the formatter from the cascade without calling getFormatter (whose own
        // actual-style path would recurse into this function).
        const withFmt = [...levels, cellStyleLevel].reverse().find((l) => typeof (l as JsonRecord).formatter === 'string');
        const pattern = withFmt ? String((withFmt as JsonRecord).formatter) : '';
        if (pattern.includes('[')) {
          const formattedData: { conditionalForeColor?: string } = {};
          applyFormatter(pattern, value, formattedData);
          // TASK 115: `foreColor === null` is the imported EXPLICIT-AUTO marker (styles.ts readStyles)
          // — it does not block the section colour either, only an explicit colour does.
          if (formattedData.conditionalForeColor && (cellStyleLevel.foreColor === undefined || cellStyleLevel.foreColor === null)) formatSectionColor = formattedData.conditionalForeColor;
        }
      }
    }
    levels.push(cellStyleLevel);
    if (area === VIEW && row >= 0 && col >= 0) {
      const conditional = sheet.conditionalFormats.styleFor(row, col, sheet.getValue(row, col));
      if (conditional) levels.push(resolve(conditional));
    }
    for (const level of levels) Object.assign(result, level);
    // The section colour lands between the inherited levels and a real cell colour: a
    // cascaded (or explicit-auto) null foreColor gives way to it, an explicit colour does not.
    if (formatSectionColor !== undefined && result.foreColor == null) result.foreColor = formatSectionColor;
    // TASK 105 (trial probe): the ACTUAL style resolves theme slot names through the
    // sheet's current colour scheme - `foreColor('accent 2')` resolves to `#ed7d31`, a
    // tinted name `accent 1 80` to its hex variant, while plain CSS colour names stay
    // verbatim (`yellow`, `beige`). The stored (getStyle) value keeps the raw token.
    const scheme = _themeTokenName(result.foreColor) || _themeTokenName(result.backColor)
      ? themeFromValue(sheet._themeValue())._colorsValue()
      : undefined;
    if (scheme) {
      if (_themeTokenName(result.foreColor)) result.foreColor = scheme.getColor(String(result.foreColor));
      if (_themeTokenName(result.backColor)) result.backColor = scheme.getColor(String(result.backColor));
    }
    /* TASK 90 round 4 (`.probe/t90/themefont.mjs`, `themefont2.mjs`, `themejson.mjs`, measured on
     * the trial): the resolved FAMILY comes from the MOST SPECIFIC cascade level that carries a
     * `fontFamily` or a `themeFont`. A level with a `themeFont` resolves its family THROUGH the
     * theme even when the same style also names an explicit family - `Body` gives the theme body
     * font name (Calibri), an unknown token passes through verbatim (`Heading` -> 'Heading',
     * 'Whatever' -> 'Whatever'), and the resolved token stays as the result's `themeFont`. When
     * the winning level supplies an explicit family instead, the result carries no themeFont at
     * all (trial: row `themeFont:Heading` + cell `Verdana` -> family Verdana, themeFont null).
     * That is why a default-style `13pt Trebuchet MS` resolves as `13pt Calibri` there: the
     * built-in default style carries `themeFont:'Body'`. */
    for (let i = levels.length - 1; i >= 0; i--) {
      const level = levels[i];
      const themeFont = level.themeFont;
      const hasFamily = level.fontFamily !== undefined && level.fontFamily !== '';
      const hasTheme = typeof themeFont === 'string' && themeFont !== '';
      if (!hasFamily && !hasTheme) continue;
      if (hasTheme) {
        result.themeFont = themeFont;
        result.fontFamily = themeFont === 'Body' ? (sheet._themeFonts?.()[1] ?? 'Calibri') : String(themeFont);
      } else {
        result.fontFamily = level.fontFamily;
        Object.assign(result, { themeFont: undefined }); // explicit family on the winning level: the trial reports no themeFont at all
      }
      break;
    }
    // TASK 107 (measured on the trial): a theme colour REFERENCE is resolved through the sheet
    // theme when the style is READ — `backColor('Accent 1')` then `backColor()` reports
    // `#5b9bd5` and `borderBottom()` reports `{color:'#ddebf7', style:1}` — while `getStyle()`
    // and the workbook JSON keep writing the name (`{"backColor":"Accent 1"}`). The resolved
    // border objects are COPIES: the stored style's own LineBorder instances are never touched.
    resolveThemeReferences(sheet, result);
    // TASK 90: the resolved style reports the shorthand the merged parts compose into, never a
    // remembered raw fragment (`font:'bold'` -> `bold 14.6667px Calibri`), like the trial.
    recomposeFont(result);
    return result;
}

/**
 * Replace the theme references of `backColor`/`foreColor` and of the border members of a
 * resolved style with the colours the sheet theme gives them (`resolveThemeColor`).
 */
function resolveThemeReferences(sheet: Worksheet, result: Style): void {
  const palette = sheet._themePalette();
  for (const key of ['backColor', 'foreColor'] as const) {
    const value = (result as JsonRecord)[key];
    if (typeof value !== 'string') continue;
    const resolved = resolveThemeColor(value, palette);
    if (resolved) (result as JsonRecord)[key] = resolved;
  }
  for (const key of ['borderTop', 'borderBottom', 'borderLeft', 'borderRight', 'diagonalUp', 'diagonalDown'] as const) {
    const border = (result as JsonRecord)[key] as { color?: unknown } | undefined;
    if (!border || typeof border !== 'object' || typeof border.color !== 'string') continue;
    const resolved = resolveThemeColor(border.color, palette);
    if (!resolved || resolved === border.color) continue;
    (result as JsonRecord)[key] = Object.assign(new LineBorder(), border, { color: resolved });
  }
}

/**
 * The style record the reference product leaves behind when a FILL (Down/Up/Left/
 * Right) copies a neighbouring cell into a single selected cell (TASK 75 sweep,
 * black-box measured): the source cell's computed style, condensed — alignment and
 * imeMode defaults always materialise, the font stays only when it differs from the
 * sheet default (then `themeFont` goes), null-valued fields are dropped and
 * `locked`/`hidden` never appear.
 */
export function fillStyleRecord(sheet: Worksheet, row: number, col: number): JsonRecord {
  const computed = asRecord(getActualStyle(sheet, row, col)) as JsonRecord;
  const defaultFont = '14.6667px Calibri'; // TASK 90 round 2: the resolved default ignores the workbook ctor `font` option (`.probe/t90/rangefont-r1.json`)
  const record: JsonRecord = {};
  if (computed.backColor != null) record.backColor = computed.backColor;
  if (computed.foreColor != null) record.foreColor = computed.foreColor;
  record.hAlign = computed.hAlign ?? 3;
  record.vAlign = computed.vAlign ?? 0;
  if (computed.font != null && computed.font !== defaultFont) record.font = computed.font;
  else if (computed.themeFont != null) record.themeFont = computed.themeFont;
  record.imeMode = computed.imeMode ?? 1;
  if (computed.formatter != null) record.formatter = computed.formatter;
  for (const key of ['borderLeft', 'borderTop', 'borderRight', 'borderBottom', 'diagonalDown', 'diagonalUp',
    'wordWrap', 'showEllipsis', 'shrinkToFit', 'textIndent', 'textDecoration', 'textOrientation', 'isVerticalText',
    // TASK 149 (ex/fc-alignment dir-rtl-official): the trial stores `textDirection` on the cell style.
    'textDirection',
    'cellType', 'cellButtons', 'watermark', 'cellPadding', 'quotePrefix'])
    if (computed[key] != null) record[key] = computed[key];
  return record;
}

export function _tableStyleAt(sheet: Worksheet, row: number, col: number): Style | null {    for (const table of sheet.tables.all()) {
      const style = table._styleFor(row, col);
      if (style) return style;
    }
    return null;
}

/**
 * TASK 90 round 2 (`.probe/t90/rangefont-r1.json` / `rangefont2-r1.json`, measured on the trial):
 * the `CellRange.themeFont()` accessor getter does NOT return the resolved actual-style member -
 * it returns the RAW `themeFont` of the MOST SPECIFIC style level in the cascade that DEFINES one
 * (cell own with a named-style reference resolved, then row, then column, then the area default),
 * whatever that value is: the built-in default style's `'Body'` is reported even when the resolved
 * actual style drops themeFont (a cell font with an explicit family), and a non-string stored value
 * round-trips verbatim (the trial's own `getActualStyle` throws on such a value; ours tolerates
 * it). Falls back to the resolved value when no level defines the member.
 */
export function _themeFontRaw(sheet: Worksheet, row: number, col: number, area = VIEW): unknown {
  const levels: (Style | null)[] = [
    row === -1 && col === -1 ? null : getStyle(sheet, row, col, area),
    row >= 0 ? getStyle(sheet, row, -1, area) : null,
    col >= 0 ? getStyle(sheet, -1, col, area) : null,
    getDefaultStyle(sheet, area),
  ];
  for (const style of levels) {
    const value = style?.themeFont;
    if (value !== undefined) return value;
  }
  return getActualStyle(sheet, row, col, area).themeFont;
}

/**
 * TASK 139 (battery `g1.editCell_value` official `after.dBase`/`u1.vb`): the trial's `editCell`
 * command materialises an anonymous AutoFormatter style record on every cell it writes a TEXT
 * value into (numbers stay style-free) and its undo drops that record again. These internal
 * accessors capture/restore/assign the cell's explicit style slot for the command layer.
 */
export function getCellStyleRecord(sheet: Worksheet, row: number, col: number, area = VIEW): Style | string | undefined {
  return sheet.area(area).cells.get(row, col)?.style;
}
export function setCellStyleRecord(sheet: Worksheet, row: number, col: number, style: Style | string | undefined, area = VIEW): void {
  const store = area === VIEW && sheet.viewAreaCache ? sheet.viewAreaCache.cells : sheet.area(area).cells;
  const cell = store.get(row, col);
  if (style === undefined) {
    if (cell && cell.style !== undefined) {
      delete cell.style;
      sheet.prune(row, col, area);
    }
    return;
  }
  if (cell) cell.style = style;
  else store.set(row, col, { style });
}
export function materializeEditStyle(sheet: Worksheet, row: number, col: number, area = VIEW): void {
  const store = area === VIEW && sheet.viewAreaCache ? sheet.viewAreaCache.cells : sheet.area(area).cells;
  const cell = store.get(row, col);
  const current = cell?.style;
  if (current && typeof current !== 'string' && current.autoFormatter !== undefined) return; // already carries the slot
  if (current && typeof current !== 'string') {
    current.autoFormatter = {};
    return;
  }
  if (typeof current === 'string') return; // named-style reference: left untouched (not measured on the trial)
  const style = new Style();
  style.autoFormatter = {};
  if (cell) cell.style = style;
  else store.set(row, col, { style });
}
/**
 * TASK 138 (batteries `e-ctrl-d`/`e-ctrl-d-bold`/`e-ctrl-r`; TASK 139b probe `.probe/t139b/fill-official.json`
 * for the `fill` and `dragDrop` commands): the trial's fill copies what the source cell PAINTS WITH,
 * not only what it stores — the resolved style (the inherited row/column/default members included) is
 * written onto every target, so a fill over a row-level `vAlign:center` leaves the target bottom-aligned
 * like the source. A named-style reference stays a reference.
 */
export function resolvedStyleForCopy(sheet: Worksheet, row: number, col: number, area = VIEW): Style {
  const stored = sheet.getStyle(row, col, area);
  const copy = stored instanceof Style ? stored.clone() : new Style();
  if (stored && typeof stored === 'object' && !(stored instanceof Style)) Object.assign(copy, stored);
  if (typeof stored === 'string') copy.name = stored;
  const actual = getActualStyle(sheet, row, col, area);
  for (const key of ['hAlign', 'vAlign', 'imeMode', 'themeFont'] as const)
    if (actual[key] !== undefined) copy[key] = actual[key];
  return copy;
}
export function setStyleName(sheet: Worksheet, row: number, col: number, name: string, area = VIEW): void {
    if (row === -1) sheet.area(area).colStyles.set(col, name);
    else if (col === -1) sheet.area(area).rowStyles.set(row, name);
    else sheet.ensure(row, col, area).style = name;
    sheet._formatterEpoch++;
    sheet.changed(row, col, area, 'styleName', undefined, name);
}

export function _setStyleProperty(sheet: Worksheet, row: number, col: number, property: string, value: unknown, area = VIEW): void {
    // TASK 119: imported cells share one Style instance per source record — clone before the
    // in-place member write so a setCell-style edit on one cell never touches its twins.
    const read = sheet.getStyle(row, col, area);
    const style =
      read === undefined || read === null
        ? new Style()
        : typeof read === 'string'
          ? (read as unknown as Style) // named-style reference: like before, a member write on it throws
          : Object.assign(new Style(), read);
    const oldValue = sheet.getActualStyle(row, col, area)[property];
    style[property] = value;
    const data = sheet.area(area);
    if (row === -1 && col === -1) data.defaultStyle = style;
    else if (row === -1) data.colStyles.set(col, style);
    else if (col === -1) data.rowStyles.set(row, style);
    else sheet.ensure(row, col, area).style = style;
    sheet._formatterEpoch++;
    if (property !== 'formatter') {
      // TASK 134 battery 6 (`batt6.setFormatter`): the trial fires NO event for a
      // formatter-only write (`setFormatter`, bound-column formatters included).
      sheet.changed(row, col, area, property, oldValue, value);
    }
}

/** True when the style record can bring a formatter (directly or by name) into a cell's actual style. */
function styleCanCarryFormatter(style: Style | string | undefined): boolean {
    if (!style) return false;
    if (typeof style === 'string') return true;
    const record = asRecord(style);
    // TASK 136 (battery key ui-comment-date-copy): an autoFormatter slot with a cached format
    // carries a formatter too (the trial resolves it into the actual style).
    const auto = record.autoFormatter as { formatCached?: unknown } | undefined;
    return record.formatter !== undefined || typeof record.parentName === 'string' || (auto !== undefined && auto !== null && typeof auto === 'object' && auto.formatCached !== undefined);
}

export function getFormatter(sheet: Worksheet, row: number, col: number, area = VIEW): unknown {
    // TASK 134 (`getText_oob`): out-of-sheet reads answer null — EXCEPT a bound column's
    // formatter, which the trial resolves virtually for every row (TASK 132 `t132-b8`).
    if (outOfBounds(sheet, row, col, area) && !(area === VIEW && sheet.hasBoundValues && sheet.boundColumns.get(col)))
      return null;
    const data = sheet.area(area);
    // Plain cell (nothing in its chain can carry a formatter, no tables, no
    // conditional formats): the resolved formatter is the area's default and
    // stable until a default/named/table/CF edit bumps the epoch. Bulk text
    // reads (search) hit this path for every cell of a data sheet (TASK 78).
    const cellStyle = row >= 0 && col >= 0 ? data.cells.peek(row, col)?.style : undefined;
    const plain =
        !styleCanCarryFormatter(cellStyle) &&
        (row < 0 || !styleCanCarryFormatter(data.rowStyles.get(row))) &&
        (col < 0 || !styleCanCarryFormatter(data.colStyles.get(col))) &&
        (area !== SheetArea.viewport || !sheet.tables._hasAny()) &&
        (area !== SheetArea.viewport || sheet.conditionalFormats.count() === 0);
    if (!plain) return sheet.getActualStyle(row, col, area).formatter;
    const cache = sheet._formatterCache;
    if (cache && cache.epoch === sheet._formatterEpoch && cache.defaultStyle === data.defaultStyle && cache.area === area)
        return cache.formatter;
    const formatter = sheet.getActualStyle(-1, -1, area).formatter;
    sheet._formatterCache = { epoch: sheet._formatterEpoch, defaultStyle: data.defaultStyle, area, formatter };
    return formatter;
}

export function setFormatter(sheet: Worksheet, row: number, col: number, value: string | GeneralFormatter, area = VIEW): void {
    sheet._setStyleProperty(row, col, 'formatter', value, area);
}

export function getCellType(sheet: Worksheet, row: number, col: number, area = VIEW): unknown {
    const stored = sheet.getActualStyle(row, col, area).cellType;
    if (!stored) {
      // TASK 132 (trial `t132-b6`): a `bindColumns` cellType is the column's editor —
      // getCellType answers it for every row of the bound column.
      if (area === SheetArea.viewport && col >= 0) {
        const binding = sheet.boundColumns.get(col);
        if (binding?.cellType) return binding.cellType;
      }
      return (sheet.cachedDefaultCellType ??= defaultCellType());
    }
    if (typeof stored === 'object' && stored && typeof (stored as { typeName?: unknown }).typeName === 'string')
      return cellTypeFromJSON(stored) ?? defaultCellType();
    return stored;
}

export function setCellType(sheet: Worksheet, row: number, col: number, value: unknown, area = VIEW): void {
    sheet._setStyleProperty(row, col, 'cellType', value ?? undefined, area);
}

export function getDataValidator(sheet: Worksheet, row: number, col: number, area = VIEW): unknown {
    if (area === VIEW) {
      for (const record of sheet.validationRecords)
        if (record.ranges.some((range) => range.contains(row, col))) return record.validator;
    }
    // TASK 134 (battery 5 `dvRemove.v0`): after `setDataValidator(r, c, null)` the trial answers
    // `undefined` (a bare property read), not null.
    return sheet.cell(row, col, area)?.validator;
}

export function _setDataValidator(
    sheet: Worksheet,
    ranged: boolean,
    row: number,
    col: number,
    third: unknown,
    fourth: number,
    fifth?: unknown,
    sixth?: number,
  ): void {
    const rows = ranged ? Number(third) : 1,
      cols = ranged ? fourth : 1,
      value = ranged ? fifth : third,
      area = ranged ? sixth : fourth;
    void area;
    const range = new Range(row, col, rows, cols);
    // TASK 134 battery 6 (`batt6.dvRemove`, `batt6b.dvRemove`): removing validators over a range
    // announces a `CellChanged` with property `validator` at the range start (old validator
    // object, new null); adding one fires nothing.
    let removedValidator: DefaultDataValidator | undefined;
    if (!value)
      for (const record of sheet.validationRecords)
        if (
          record.ranges.some(
            (existing) =>
              existing.row < range.row + range.rowCount && range.row < existing.row + existing.rowCount &&
              existing.col < range.col + range.colCount && range.col < existing.col + existing.colCount,
          )
        ) {
          removedValidator = record.validator;
          break;
        }
    sheet._setValidatorRecord(range, (value ?? null) as DefaultDataValidator | null);
    if (removedValidator) sheet.changed(range.row, range.col, VIEW, 'validator', removedValidator, null);
}

export function _setValidatorRecord(sheet: Worksheet, range: Range, validator: DefaultDataValidator | null): void {
    const next: { ranges: Range[]; validator: DefaultDataValidator }[] = [];
    for (const record of sheet.validationRecords) {
      const remaining: Range[] = [];
      for (const existing of record.ranges) remaining.push(...subtractRange(existing, range));
      if (remaining.length) next.push({ ranges: remaining, validator: record.validator });
    }
    if (validator) {
      const existing = next.find((record) => record.validator === validator);
      if (existing) existing.ranges.push(new Range(range.row, range.col, range.rowCount, range.colCount));
      else next.push({ ranges: [new Range(range.row, range.col, range.rowCount, range.colCount)], validator });
    }
    sheet.validationRecords = next;
    for (const record of sheet.validationRecords) {
      // Validators created outside the class (custom objects) may lack `_ranges`.
      if (typeof record.validator._ranges === 'function') record.validator._ranges(record.ranges);
    }
    for (let r = range.row; r < range.row + range.rowCount; r++)
      for (let c = range.col; c < range.col + range.colCount; c++) {
        const cell = sheet.cell(r, c);
        if (!cell) continue;
        if (validator) cell.validator = validator;
        else delete cell.validator;
        sheet.prune(r, c);
      }
    sheet.batch.invalidate();
}

export function isValid(sheet: Worksheet, row: number, column: number, value: unknown): boolean {
    const validator = sheet.getDataValidator(row, column) as DefaultDataValidator | null;
    if (!validator || typeof validator.isValid !== 'function') return true;
    return validator.isValid(sheet, row, column, value);
}

export function getTag(sheet: Worksheet, row: number, col: number, area = VIEW): unknown {
    return sheet.cell(row, col, area)?.tag;
}

export function setTag(sheet: Worksheet, row: number, col: number, value: unknown, area = VIEW): void {
    const cell = sheet.ensure(row, col, area);
    const old = cell.tag;
    if (value === undefined) delete cell.tag;
    else cell.tag = value;
    sheet.prune(row, col, area);
    // TASK 134 battery 6 (`batt6.cellTagComment`, `batt6b.cellTag`): the trial announces a tag
    // write as `CellChanged` with property name `tag`.
    sheet.changed(row, col, area, 'tag', old, value);
}

export function getDefaultValue(sheet: Worksheet, row: number, col: number): unknown {
    return sheet.cell(row, col)?.defaultValue;
}

export function setDefaultValue(sheet: Worksheet, row: number, col: number, value: unknown): void {
    sheet.ensure(row, col).defaultValue = value;
}

export function getBindingPath(sheet: Worksheet, row: number, col: number): string | undefined {
    // TASK 132 (trial `t132-e1`): an unbound cell reports `undefined`, not ''.
    return sheet.cell(row, col)?.bindingPath;
}

export function getAltText(sheet: Worksheet, row: number, col: number, area = VIEW): unknown {
    return sheet.cell(row, col, area)?.altText;
}

export function setAltText(sheet: Worksheet, row: number, col: number, value: string, area = VIEW): void {
    sheet.ensure(row, col, area).altText = value;
}

export function tag(sheet: Worksheet, value?: unknown): unknown {
    if (!arguments.length) return sheet.area().tag;
    sheet.area().tag = value;
    return sheet;
}

export function setBindingPath(sheet: Worksheet, row: number, col: number, value: string): Worksheet {
    sheet.ensure(row, col).bindingPath = value;
    return sheet;
}

export function getStyleName(sheet: Worksheet, row: number, col: number, area = VIEW): string | null | undefined {
    // The trial keeps the applied named-style reference: a raw string stored on the cell/row/column
    // (or, when a Style object was assigned, its `parentName`).
    const data = sheet.area(area);
    const raw =
      row === -1 && col === -1
        ? data.defaultStyle
        : row === -1
          ? data.colStyles.get(col)
          : col === -1
            ? data.rowStyles.get(row)
            : sheet.cell(row, col, area)?.style;
    if (typeof raw === 'string') return raw;
    const style = raw as Style | undefined | null;
    if (!style) return null;
    // Trial: the applied named style's own `name` is reported; a plain Style object without a
    // name reports `undefined` (TASK 46 probe).
    return typeof style.name === 'string' ? style.name : undefined;
}

export function _removeValidatorRanges(sheet: Worksheet, range: Range): void {
    sheet._setValidatorRecord(range, null);
}
