/* Cell Styles gallery: the built-in style definitions, the cell-type style
 * templates they register lazily on the workbook, and the tile-apply logic. */
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Style, Workbook } from '../core-internals.ts';
import { createStyle } from '../core-internals.ts';
import { activeRanges, activeSheet } from './base.ts';

export interface CellStyleDef { name: string; /** Gallery title override (the official tile shows a truncated "Explanatory..."). */ display?: string; group: string; value?: string; style?: Record<string, unknown>; preview?: string; /** CSS for the gallery preview when it must show the style as styled text (Titles and Headings). */ previewCss?: Record<string, string>; plain?: boolean; kind?: 'style' | 'cellType'; /** Exact official properties for the workbook named style (theme tokens, Arial/Century fonts, accounting formats, borders). */ built?: Record<string, unknown>; /** The trial's `builtInId` marker recorded in the serialized named style. */ builtInId?: number }

/** One cellButton for the cell-type style templates: a right-positioned button; `imageType` uses the
 *  core CellButton image enum numbering (clear=2, cancel=3, ok=4, dropdown=5); visibility: 0=always, 2=onEditing. */
const cellTypeButton = (command: string, imageType: number, position = 1, visibility = 0): Record<string, unknown> => ({ command, imageType, position, visibility });

/**
 * Definitions of the workbook-level named styles that the "Color, DateTime and Other Cell Type
 * Style" gallery tiles apply. A tile click registers the template as a named style and points the
 * selection's cell style `parentName` at it (same mechanism and ids as the official gallery,
 * observed through `getStyle().parentName` / `getNamedStyle().toJSON()`). Button `command` values
 * route through the designer cell-button command dispatcher.
 */
export function cellTypeStyleTemplate(name: string): Record<string, unknown> | null {
  const dropDownCalendar = (option: Record<string, unknown>): Record<string, unknown> => ({ type: 1, option });
  switch (name) {
    case 'colorPicker-cellbutton':
      return { name, cellButtons: [cellTypeButton('openColorPicker', 5)] };
    case 'datetimepicker-cellbutton':
      return { name, cellButtons: [cellTypeButton('openDateTimePicker', 5)], dropDowns: [dropDownCalendar({ calendarPage: 3, showTime: true, showDateRange: false, startDay: 7 })] };
    case 'dateRangePicker-cellbutton':
      return {
        name,
        formatter: '=IF(ISBLANK(@), "", TEXT(@.start, "m/d/yyyy")&"~"&TEXT(@.end, "m/d/yyyy"))',
        cellButtons: [cellTypeButton('openDateTimePicker', 5)],
        dropDowns: [dropDownCalendar({ calendarPage: 3, showTime: false, showDateRange: true, startDay: 7, showBuiltInDateRange: true })],
      };
    case 'timepicker-cellbutton':
      return { name, cellButtons: [cellTypeButton('openTimePicker', 5)], dropDowns: [{ type: 2, option: { min: {}, max: { hour: 23, minute: 59, second: 59 }, step: { hour: 1 }, formatString: 'hh:mm', height: 200 } }] };
    case 'calculator-cellbutton':
      return { name, cellButtons: [cellTypeButton('openCalculator', 5)], dropDowns: [] };
    case 'monthpicker-cellbutton': {
      const stopYear = new Date().getFullYear();
      return { name, cellButtons: [cellTypeButton('openMonthPicker', 5)], dropDowns: [{ type: 3, option: { startYear: stopYear - 10, stopYear, height: 300 } }] };
    }
    case 'slider-cellbutton':
      return { name, cellButtons: [cellTypeButton('openSlider', 5)], dropDowns: [{ type: 5, option: { min: 0, max: 100, direction: 0, height: 350, width: 350, scaleVisible: false, step: 1 } }] };
    case 'sliderRange-cellbutton':
      return {
        name,
        formatter: '=IF(ISBLANK(@), "", @.start&"~"&@.end)',
        cellButtons: [cellTypeButton('openSlider', 5)],
        dropDowns: [{ type: 5, option: { min: 0, max: 100, direction: 0, height: 350, width: 350, scaleVisible: false, step: 1, showNumberRange: true } }],
      };
    case 'okcancel-cellbutton':
      return { name, cellButtons: [cellTypeButton('commitInputNavigationDown', 4, 1, 2), cellTypeButton('cancelInput', 3, 1, 2)], dropDowns: [] };
    case 'clear-cellbutton':
      return { name, cellButtons: [cellTypeButton('clear', 2)], dropDowns: [] };
    default:
      return null;
  }
}

/** All cell-type style template names, in gallery tile order. */
export const cellTypeStyleTemplateNames = [
  'colorPicker-cellbutton', 'datetimepicker-cellbutton', 'dateRangePicker-cellbutton', 'timepicker-cellbutton', 'calculator-cellbutton',
  'monthpicker-cellbutton', 'slider-cellbutton', 'sliderRange-cellbutton', 'okcancel-cellbutton', 'clear-cellbutton',
];
const ACCENTS = ['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47'];
const tint = (hex: string, amount: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const mix = (channel: number): number => Math.round(channel + (255 - channel) * amount);
  return `#${[mix((n >> 16) & 255), mix((n >> 8) & 255), mix(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
const CELL_STYLES: CellStyleDef[] = [
  { name: 'Color', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'colorPicker-cellbutton' },
  { name: 'DateTime', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'datetimepicker-cellbutton' },
  { name: 'DateRange', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'dateRangePicker-cellbutton' },
  { name: 'Time', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'timepicker-cellbutton' },
  { name: 'Calculator', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'calculator-cellbutton' },
  { name: 'Month', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'monthpicker-cellbutton' },
  { name: 'Slider', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'slider-cellbutton' },
  { name: 'NumberRange', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'sliderRange-cellbutton' },
  { name: 'OKCancel', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'okcancel-cellbutton' },
  { name: 'Clear', group: 'Color, DateTime and Other Cell Type Style', kind: 'cellType', value: 'clear-cellbutton' },
  /* TASK 111 (trial black-box sweep, .probe saved dumps): the gallery applies a built-in by
   * registering a workbook-level named style with these exact properties (theme tokens stay
   * tokens, borders with no color serialize as `{style:N}`, and the style carries the trial's
   * `builtInId` marker) and pointing the cell's own style at it through `parentName`. */
  { name: 'Normal', group: 'Good, Bad and Neutral', style: {}, built: {} },
  { name: 'Bad', group: 'Good, Bad and Neutral', style: { backColor: '#ffc7ce', foreColor: '#9c0006' }, built: { backColor: '#FFC7CE', foreColor: '#9C0006', builtInId: 27 } },
  { name: 'Good', group: 'Good, Bad and Neutral', style: { backColor: '#c6efce', foreColor: '#006100' }, built: { backColor: '#C6EFCE', foreColor: '#006100', builtInId: 26 } },
  { name: 'Neutral', group: 'Good, Bad and Neutral', style: { backColor: '#ffeb9c', foreColor: '#9c6500' }, built: { backColor: '#FFEB9C', foreColor: '#9C6500', builtInId: 28 } },
  { name: 'Calculation', group: 'Data And Model', style: { backColor: '#f2f2f2', foreColor: '#fa7d00', fontWeight: 'bold' }, built: { backColor: '#F2F2F2', foreColor: '#FCA957', font: 'bold 14.6667px Arial', themeFont: 'Body', borderLeft: { style: 1 }, borderTop: { style: 1 }, borderRight: { style: 1 }, borderBottom: { style: 1 }, builtInId: 22 } },
  { name: 'Check Cell', group: 'Data And Model', style: { backColor: '#a5a5a5', foreColor: '#ffffff', fontWeight: 'bold' }, built: { backColor: '#A5A5A5', foreColor: '#FFFFFF', font: 'bold 14.6667px Arial', themeFont: 'Body', borderLeft: { style: 6 }, borderTop: { style: 6 }, borderRight: { style: 6 }, borderBottom: { style: 6 }, builtInId: 23 } },
  { name: 'Explanatory Text', display: 'Explanatory...', group: 'Data And Model', style: { foreColor: '#7f7f7f', fontStyle: 'italic', fontWeight: 'bold' }, built: { foreColor: '#7F7F7F', font: 'italic bold 14.6667px Arial', themeFont: 'Body', builtInId: 53 } },
  { name: 'Input', group: 'Data And Model', style: { backColor: '#ffcc99', foreColor: '#3f3f76' }, built: { backColor: '#FFCC99', foreColor: '#3F3F76', font: 'bold 14.6667px Arial', themeFont: 'Body', borderLeft: { style: 1 }, borderTop: { style: 1 }, borderRight: { style: 1 }, borderBottom: { style: 1 }, builtInId: 20 } },
  { name: 'Linked Cell', group: 'Data And Model', style: { foreColor: '#fa7d00' }, built: { foreColor: '#FCA957', font: 'bold 14.6667px Arial', themeFont: 'Body', borderBottom: { color: '#FDD3A9', style: 6 }, builtInId: 24 } },
  { name: 'Note', group: 'Data And Model', style: { backColor: '#ffffcc', borderLeft: { style: 1 }, borderTop: { style: 1 }, borderRight: { style: 1 }, borderBottom: { style: 1 } }, built: { backColor: '#FFFFCC', font: '14.6667px Arial', themeFont: 'Body', borderLeft: { style: 1 }, borderTop: { style: 1 }, borderRight: { style: 1 }, borderBottom: { style: 1 }, builtInId: 10 } },
  { name: 'Output', group: 'Data And Model', style: { backColor: '#f2f2f2', fontWeight: 'bold' }, built: { backColor: '#F2F2F2', font: 'bold 14.6667px Arial', themeFont: 'Body', borderLeft: { style: 1 }, borderTop: { style: 1 }, borderRight: { style: 1 }, borderBottom: { style: 1 }, builtInId: 21 } },
  { name: 'Warning Text', group: 'Data And Model', style: { foreColor: '#ff3030' }, built: { foreColor: '#FF3030', font: '14.6667px Arial', themeFont: 'Body', builtInId: 11 } },
  { name: 'Hyperlink', group: 'Data And Model', style: { foreColor: '#0563c1', textDecoration: 'underline' }, built: { foreColor: 'hyperlink', font: '14.6667px Calibri', themeFont: 'Body', textDecoration: 1, builtInId: 8 } },
  { name: 'Heading 1', group: 'Titles and Headings', style: { fontSize: '20px', fontFamily: 'Arial', foreColor: '#44546a', fontWeight: 'bold' }, preview: 'Heading 1', previewCss: { borderBottom: '2px solid #4472c4', fontWeight: 'bold' }, built: { foreColor: 'Text 2', font: 'bold 20px Arial', themeFont: 'Body', borderBottom: { color: 'Accent 1', style: 2 }, builtInId: 16 } },
  { name: 'Heading 2', group: 'Titles and Headings', style: { fontSize: '17px', fontFamily: 'Arial', foreColor: '#44546a', fontWeight: 'bold' }, preview: 'Heading 2', previewCss: { borderBottom: '2px solid #d6dce4', fontWeight: 'bold' }, built: { foreColor: 'Text 2', font: 'bold 17px Arial', themeFont: 'Body', borderBottom: { color: 'Accent 1 40', style: 2 }, builtInId: 17 } },
  { name: 'Heading 3', group: 'Titles and Headings', style: { fontSize: '14.6667px', fontFamily: 'Arial', foreColor: '#44546a', fontWeight: 'bold' }, preview: 'Heading 3', previewCss: { borderBottom: '1px solid #d6dce4', fontWeight: 'bold' }, built: { foreColor: 'Text 2', font: 'bold 14.6667px Arial', themeFont: 'Body', borderBottom: { color: 'Accent 1 40', style: 1 }, builtInId: 18 } },
  { name: 'Heading 4', group: 'Titles and Headings', style: { fontSize: '14.6667px', fontFamily: 'Arial', foreColor: '#44546a', fontWeight: 'bold' }, preview: 'Heading 4', previewCss: { fontWeight: 'bold' }, built: { foreColor: 'Text 2', font: 'bold 14.6667px Arial', themeFont: 'Body', builtInId: 19 } },
  { name: 'Title', group: 'Titles and Headings', style: { fontSize: '24px', fontFamily: 'Century', foreColor: '#44546a', fontWeight: 'bold' }, preview: 'Title', previewCss: { fontWeight: 'bold' }, built: { foreColor: 'Text 2', font: 'bold 24px Century', themeFont: 'Headings', builtInId: 15 } },
  { name: 'Total', group: 'Titles and Headings', style: { fontWeight: 'bold', borderTop: { color: '#1f497d', style: 1 }, borderBottom: { color: '#4472c4', style: 6 } }, preview: 'Total', previewCss: { fontWeight: 'bold', borderTop: '1px solid #1f497d', borderBottom: '3px solid #4472c4' }, built: { font: 'bold 14.6667px Arial', themeFont: 'Body', borderTop: { color: '#1F497D', style: 1 }, borderBottom: { color: 'Accent 1', style: 6 }, builtInId: 25 } },
  ...['20%', '40%', '60%', ''].flatMap((level, _row) => ACCENTS.map((accent, index) => ({
    name: level ? `${level} - Accent${index + 1}` : `Accent${index + 1}`,
    group: 'Themed Cell Style',
    style: {
      backColor: level === '20%' ? tint(accent, 0.8) : level === '40%' ? tint(accent, 0.6) : level === '60%' ? tint(accent, 0.4) : accent,
      foreColor: level === '' ? '#ffffff' : '#000000',
      fontWeight: 'normal',
    },
    // The trial stores these as theme tokens: base accent = "Accent N 0" with "Background 1 0"
    // text; the tints carry "Text 1 0". builtInId: base 29 + (n-1)*4, +1/+2/+3 for 20/40/60%.
    built: {
      backColor: `Accent ${index + 1} ${level === '20%' ? 80 : level === '40%' ? 60 : level === '60%' ? 40 : 0}`,
      foreColor: level === '' ? 'Background 1 0' : 'Text 1 0',
      builtInId: 29 + index * 4 + (level === '20%' ? 1 : level === '40%' ? 2 : level === '60%' ? 3 : 0),
    },
  }))),
  // The trial's Number Format tiles carry the full Excel accounting format strings, not the
  // short `#,##0.00`/`$#,##0.00` forms (visible: right-aligned currency symbol, blanks as `-`).
  { plain: true, name: 'Comma', group: 'Number Format', style: { formatter: '#,##0.00' }, built: { formatter: '_(* #,##0.00_);_(* (#,##0.00);_(* "-"??_);_(@_)', builtInId: 3 } },
  { plain: true, name: 'Comma [0]', group: 'Number Format', style: { formatter: '#,##0' }, built: { formatter: '_(* #,##0_);_(* (#,##0);_(* "-"_);_(@_)', builtInId: 6 } },
  { plain: true, name: 'Currency', group: 'Number Format', style: { formatter: '$#,##0.00' }, built: { formatter: '_($* #,##0.00_);_($* (#,##0.00);_($* "-"??_);_(@_)', builtInId: 4 } },
  { plain: true, name: 'Currency [0]', group: 'Number Format', style: { formatter: '$#,##0' }, built: { formatter: '_($* #,##0_);_($* (#,##0);_($* "-"_);_(@_)', builtInId: 7 } },
  { plain: true, name: 'Percent', group: 'Number Format', style: { formatter: '0%' }, built: { formatter: '0%', builtInId: 5 } },
];
export const cellStyleGroups = Array.from(new Set(CELL_STYLES.map((s) => s.group))).map((name) => ({
  name,
  columns: name === 'Color, DateTime and Other Cell Type Style' ? 5 : 6,
  styles: CELL_STYLES.filter((s) => s.group === name).map((style) => ({ ...style, preview: style.preview ?? style.display ?? style.name })),
}));

/** Copy one resolved style's own (defined) fields into a fresh Style. `name` and `parentName`
 *  are skipped so the caller can set the new parent link. Mirrors the official gallery, which
 *  materialises the previously resolved properties into the cell style and re-points parentName. */
function copyStyleFields(source: object | null, target: object): void {
  if (!source) return;
  const from = source as Record<string, unknown>, to = target as Record<string, unknown>;
  for (const [key, value] of Object.entries(from)) {
    if (value === undefined || key === 'name' || key === 'parentName' || typeof value === 'function') continue;
    to[key] = value;
  }
}

/** Register one cell-type named style on the workbook if not present yet (official registers lazily). */
export function registerCellStyleTemplate(d: Designer, name: string): void {
  const wb: Workbook = d.getWorkbook();
  if (wb.getNamedStyle(name)) return;
  const def = cellTypeStyleTemplate(name);
  if (!def) return;
  const style = new d.gc.Spread.Sheets.Style();
  Object.assign(style, def);
  wb.addNamedStyle(style);
}

/** Point every selected cell's style at a workbook named style through its `parentName`. */
function setCellStyleParentName(d: Designer, name: string): void {
  const sheet = activeSheet(d), GC = d.gc;
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row), c = Math.max(0, range.col);
    const rc = range.rowCount < 0 ? sheet.getRowCount() : Math.max(1, range.rowCount);
    const cc = range.colCount < 0 ? sheet.getColumnCount() : Math.max(1, range.colCount);
    if (rc * cc > 4096) {
      // Very large selection: skip the per-cell merge of previous resolved styles.
      // Options-object form of our core's Style constructor (the contract lists positional args only).
      sheet.getRange(r, c, rc, cc).setStyle(createStyle(GC, { parentName: name }));
      continue;
    }
    for (let row = r; row < r + rc; row++) {
      for (let col = c; col < c + cc; col++) {
        const style = new GC.Spread.Sheets.Style();
        copyStyleFields(sheet.getStyle(row, col), style);
        style.parentName = name;
        sheet.setStyle(row, col, style);
      }
    }
  }
}

/** Register one built-in gallery style as a workbook named style (trial materialization,
 *  TASK 111): exact properties from `built` (theme tokens kept as tokens, `builtInId` marker). */
function registerBuiltInStyle(d: Designer, name: string, props: Record<string, unknown>): void {
  const wb: Workbook = d.getWorkbook();
  if (wb.getNamedStyle(name)) return;
  const style = new d.gc.Spread.Sheets.Style();
  Object.assign(style, props);
  style.name = name;
  wb.addNamedStyle(style);
}

export function applyCellStyle(d: Designer, value: string): void {
  const wb: Workbook = d.getWorkbook();
  const item = CELL_STYLES.find((s) => (s.value ?? s.name) === value);
  if (item?.kind === 'cellType') {
    const templateName = item.value as string;
    registerCellStyleTemplate(d, templateName);
    setCellStyleParentName(d, templateName);
    return;
  }
  if (!item && wb.getNamedStyle(value)) {
    // Custom section tile: a user-created workbook named style (see New Cell Style...).
    setCellStyleParentName(d, value);
    return;
  }
  if (item) {
    // TASK 111: the trial registers the built-in as a workbook named style and the cell keeps
    // only its base defaults plus `parentName` — verified black-box (getStyle().toJSON()).
    registerBuiltInStyle(d, item.name, { ...(item.built ?? item.style ?? {}) });
    setCellStyleParentName(d, item.name);
  }
}

/** Gallery "Custom" section entries: workbook named styles that are not gallery tiles or templates. */
export function customCellStyles(d: Designer): { name: string; foreColor?: string; backColor?: string; font?: string }[] {
  const builtin = new Set(CELL_STYLES.map((s) => s.name.toLowerCase()));
  const templates = new Set(cellTypeStyleTemplateNames);
  let styles: Style[] = [];
  try {
    styles = d.getWorkbook().getNamedStyles() ?? [];
  } catch {
    return [];
  }
  return styles
    .map((style) => ({
      name: String(style.name ?? ''),
      foreColor: typeof style.foreColor === 'string' && style.foreColor ? style.foreColor : undefined,
      backColor: typeof style.backColor === 'string' && style.backColor ? style.backColor : undefined,
      font: typeof style.font === 'string' && style.font ? style.font : undefined,
    }))
    .filter((entry) => entry.name && !templates.has(entry.name) && !builtin.has(entry.name.toLowerCase()));
}
