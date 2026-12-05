export interface CellStyleDef {
  name: string;
  /** Gallery title override (the official tile shows a truncated "Explanatory..."). */ display?: string;
  group: string;
  value?: string;
  style?: Record<string, unknown>;
  preview?: string;
  /** CSS for the gallery preview when it must show the style as styled text (Titles and Headings). */ previewCss?: Record<
    string,
    string
  >;
  plain?: boolean;
  kind?: 'style' | 'cellType';
  /** Exact official properties for the workbook named style (theme tokens, Arial/Century fonts, accounting formats, borders). */ built?: Record<
    string,
    unknown
  >;
  /** The trial's `builtInId` marker recorded in the serialized named style. */ builtInId?: number;
}

const ACCENTS = [
  '#4472c4',
  '#ed7d31',
  '#a5a5a5',
  '#ffc000',
  '#5b9bd5',
  '#70ad47',
];
const tint = (hex: string, amount: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const mix = (channel: number): number =>
    Math.round(channel + (255 - channel) * amount);
  return `#${[mix((n >> 16) & 255), mix((n >> 8) & 255), mix(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
function accentTint(level: string): number {
  switch (level) {
    case '20%':
      return 80;
    case '40%':
      return 60;
    case '60%':
      return 40;
    default:
      return 0;
  }
}

function accentLevelId(level: string): number {
  switch (level) {
    case '20%':
      return 1;
    case '40%':
      return 2;
    case '60%':
      return 3;
    default:
      return 0;
  }
}

export const CELL_STYLES: CellStyleDef[] = [
  {
    name: 'Color',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'colorPicker-cellbutton',
  },
  {
    name: 'DateTime',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'datetimepicker-cellbutton',
  },
  {
    name: 'DateRange',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'dateRangePicker-cellbutton',
  },
  {
    name: 'Time',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'timepicker-cellbutton',
  },
  {
    name: 'Calculator',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'calculator-cellbutton',
  },
  {
    name: 'Month',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'monthpicker-cellbutton',
  },
  {
    name: 'Slider',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'slider-cellbutton',
  },
  {
    name: 'NumberRange',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'sliderRange-cellbutton',
  },
  {
    name: 'OKCancel',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'okcancel-cellbutton',
  },
  {
    name: 'Clear',
    group: 'Color, DateTime and Other Cell Type Style',
    kind: 'cellType',
    value: 'clear-cellbutton',
  },
  /* TASK 111 (trial black-box sweep, .probe saved dumps): the gallery applies a built-in by
   * registering a workbook-level named style with these exact properties (theme tokens stay
   * tokens, borders with no color serialize as `{style:N}`, and the style carries the trial's
   * `builtInId` marker) and pointing the cell's own style at it through `parentName`. */
  { name: 'Normal', group: 'Good, Bad and Neutral', style: {}, built: {} },
  {
    name: 'Bad',
    group: 'Good, Bad and Neutral',
    style: { backColor: '#ffc7ce', foreColor: '#9c0006' },
    built: { backColor: '#FFC7CE', foreColor: '#9C0006', builtInId: 27 },
  },
  {
    name: 'Good',
    group: 'Good, Bad and Neutral',
    style: { backColor: '#c6efce', foreColor: '#006100' },
    built: { backColor: '#C6EFCE', foreColor: '#006100', builtInId: 26 },
  },
  {
    name: 'Neutral',
    group: 'Good, Bad and Neutral',
    style: { backColor: '#ffeb9c', foreColor: '#9c6500' },
    built: { backColor: '#FFEB9C', foreColor: '#9C6500', builtInId: 28 },
  },
  {
    name: 'Calculation',
    group: 'Data And Model',
    style: { backColor: '#f2f2f2', foreColor: '#fa7d00', fontWeight: 'bold' },
    built: {
      backColor: '#F2F2F2',
      foreColor: '#FCA957',
      font: 'bold 14.6667px Arial',
      themeFont: 'Body',
      borderLeft: { style: 1 },
      borderTop: { style: 1 },
      borderRight: { style: 1 },
      borderBottom: { style: 1 },
      builtInId: 22,
    },
  },
  {
    name: 'Check Cell',
    group: 'Data And Model',
    style: { backColor: '#a5a5a5', foreColor: '#ffffff', fontWeight: 'bold' },
    built: {
      backColor: '#A5A5A5',
      foreColor: '#FFFFFF',
      font: 'bold 14.6667px Arial',
      themeFont: 'Body',
      borderLeft: { style: 6 },
      borderTop: { style: 6 },
      borderRight: { style: 6 },
      borderBottom: { style: 6 },
      builtInId: 23,
    },
  },
  {
    name: 'Explanatory Text',
    display: 'Explanatory...',
    group: 'Data And Model',
    style: { foreColor: '#7f7f7f', fontStyle: 'italic', fontWeight: 'bold' },
    built: {
      foreColor: '#7F7F7F',
      font: 'italic bold 14.6667px Arial',
      themeFont: 'Body',
      builtInId: 53,
    },
  },
  {
    name: 'Input',
    group: 'Data And Model',
    style: { backColor: '#ffcc99', foreColor: '#3f3f76' },
    built: {
      backColor: '#FFCC99',
      foreColor: '#3F3F76',
      font: 'bold 14.6667px Arial',
      themeFont: 'Body',
      borderLeft: { style: 1 },
      borderTop: { style: 1 },
      borderRight: { style: 1 },
      borderBottom: { style: 1 },
      builtInId: 20,
    },
  },
  {
    name: 'Linked Cell',
    group: 'Data And Model',
    style: { foreColor: '#fa7d00' },
    built: {
      foreColor: '#FCA957',
      font: 'bold 14.6667px Arial',
      themeFont: 'Body',
      borderBottom: { color: '#FDD3A9', style: 6 },
      builtInId: 24,
    },
  },
  {
    name: 'Note',
    group: 'Data And Model',
    style: {
      backColor: '#ffffcc',
      borderLeft: { style: 1 },
      borderTop: { style: 1 },
      borderRight: { style: 1 },
      borderBottom: { style: 1 },
    },
    built: {
      backColor: '#FFFFCC',
      font: '14.6667px Arial',
      themeFont: 'Body',
      borderLeft: { style: 1 },
      borderTop: { style: 1 },
      borderRight: { style: 1 },
      borderBottom: { style: 1 },
      builtInId: 10,
    },
  },
  {
    name: 'Output',
    group: 'Data And Model',
    style: { backColor: '#f2f2f2', fontWeight: 'bold' },
    built: {
      backColor: '#F2F2F2',
      font: 'bold 14.6667px Arial',
      themeFont: 'Body',
      borderLeft: { style: 1 },
      borderTop: { style: 1 },
      borderRight: { style: 1 },
      borderBottom: { style: 1 },
      builtInId: 21,
    },
  },
  {
    name: 'Warning Text',
    group: 'Data And Model',
    style: { foreColor: '#ff3030' },
    built: {
      foreColor: '#FF3030',
      font: '14.6667px Arial',
      themeFont: 'Body',
      builtInId: 11,
    },
  },
  {
    name: 'Hyperlink',
    group: 'Data And Model',
    style: { foreColor: '#0563c1', textDecoration: 'underline' },
    built: {
      foreColor: 'hyperlink',
      font: '14.6667px Calibri',
      themeFont: 'Body',
      textDecoration: 1,
      builtInId: 8,
    },
  },
  {
    name: 'Heading 1',
    group: 'Titles and Headings',
    style: {
      fontSize: '20px',
      fontFamily: 'Arial',
      foreColor: '#44546a',
      fontWeight: 'bold',
    },
    preview: 'Heading 1',
    previewCss: { borderBottom: '2px solid #4472c4', fontWeight: 'bold' },
    built: {
      foreColor: 'Text 2',
      font: 'bold 20px Arial',
      themeFont: 'Body',
      borderBottom: { color: 'Accent 1', style: 2 },
      builtInId: 16,
    },
  },
  {
    name: 'Heading 2',
    group: 'Titles and Headings',
    style: {
      fontSize: '17px',
      fontFamily: 'Arial',
      foreColor: '#44546a',
      fontWeight: 'bold',
    },
    preview: 'Heading 2',
    previewCss: { borderBottom: '2px solid #d6dce4', fontWeight: 'bold' },
    built: {
      foreColor: 'Text 2',
      font: 'bold 17px Arial',
      themeFont: 'Body',
      borderBottom: { color: 'Accent 1 40', style: 2 },
      builtInId: 17,
    },
  },
  {
    name: 'Heading 3',
    group: 'Titles and Headings',
    style: {
      fontSize: '14.6667px',
      fontFamily: 'Arial',
      foreColor: '#44546a',
      fontWeight: 'bold',
    },
    preview: 'Heading 3',
    previewCss: { borderBottom: '1px solid #d6dce4', fontWeight: 'bold' },
    built: {
      foreColor: 'Text 2',
      font: 'bold 14.6667px Arial',
      themeFont: 'Body',
      borderBottom: { color: 'Accent 1 40', style: 1 },
      builtInId: 18,
    },
  },
  {
    name: 'Heading 4',
    group: 'Titles and Headings',
    style: {
      fontSize: '14.6667px',
      fontFamily: 'Arial',
      foreColor: '#44546a',
      fontWeight: 'bold',
    },
    preview: 'Heading 4',
    previewCss: { fontWeight: 'bold' },
    built: {
      foreColor: 'Text 2',
      font: 'bold 14.6667px Arial',
      themeFont: 'Body',
      builtInId: 19,
    },
  },
  {
    name: 'Title',
    group: 'Titles and Headings',
    style: {
      fontSize: '24px',
      fontFamily: 'Century',
      foreColor: '#44546a',
      fontWeight: 'bold',
    },
    preview: 'Title',
    previewCss: { fontWeight: 'bold' },
    built: {
      foreColor: 'Text 2',
      font: 'bold 24px Century',
      themeFont: 'Headings',
      builtInId: 15,
    },
  },
  {
    name: 'Total',
    group: 'Titles and Headings',
    style: {
      fontWeight: 'bold',
      borderTop: { color: '#1f497d', style: 1 },
      borderBottom: { color: '#4472c4', style: 6 },
    },
    preview: 'Total',
    previewCss: {
      fontWeight: 'bold',
      borderTop: '1px solid #1f497d',
      borderBottom: '3px solid #4472c4',
    },
    built: {
      font: 'bold 14.6667px Arial',
      themeFont: 'Body',
      borderTop: { color: '#1F497D', style: 1 },
      borderBottom: { color: 'Accent 1', style: 6 },
      builtInId: 25,
    },
  },
  ...['20%', '40%', '60%', ''].flatMap((level, _row) =>
    ACCENTS.map((accent, index) => ({
      name: level ? `${level} - Accent${index + 1}` : `Accent${index + 1}`,
      group: 'Themed Cell Style',
      style: {
        backColor: accentTint(level)
          ? tint(accent, accentTint(level) / 100)
          : accent,
        foreColor: level === '' ? '#ffffff' : '#000000',
        fontWeight: 'normal',
      },
      // The trial stores these as theme tokens: base accent = "Accent N 0" with "Background 1 0"
      // text; the tints carry "Text 1 0". builtInId: base 29 + (n-1)*4, +1/+2/+3 for 20/40/60%.
      built: {
        backColor: `Accent ${index + 1} ${accentTint(level)}`,
        foreColor: level === '' ? 'Background 1 0' : 'Text 1 0',
        builtInId: 29 + index * 4 + accentLevelId(level),
      },
    })),
  ),
  // The trial's Number Format tiles carry the full Excel accounting format strings, not the
  // short `#,##0.00`/`$#,##0.00` forms (visible: right-aligned currency symbol, blanks as `-`).
  {
    plain: true,
    name: 'Comma',
    group: 'Number Format',
    style: { formatter: '#,##0.00' },
    built: {
      formatter: '_(* #,##0.00_);_(* (#,##0.00);_(* "-"??_);_(@_)',
      builtInId: 3,
    },
  },
  {
    plain: true,
    name: 'Comma [0]',
    group: 'Number Format',
    style: { formatter: '#,##0' },
    built: {
      formatter: '_(* #,##0_);_(* (#,##0);_(* "-"_);_(@_)',
      builtInId: 6,
    },
  },
  {
    plain: true,
    name: 'Currency',
    group: 'Number Format',
    style: { formatter: '$#,##0.00' },
    built: {
      formatter: '_($* #,##0.00_);_($* (#,##0.00);_($* "-"??_);_(@_)',
      builtInId: 4,
    },
  },
  {
    plain: true,
    name: 'Currency [0]',
    group: 'Number Format',
    style: { formatter: '$#,##0' },
    built: {
      formatter: '_($* #,##0_);_($* (#,##0);_($* "-"_);_(@_)',
      builtInId: 7,
    },
  },
  {
    plain: true,
    name: 'Percent',
    group: 'Number Format',
    style: { formatter: '0%' },
    built: { formatter: '0%', builtInId: 5 },
  },
];
export const cellStyleGroups = Array.from(
  new Set(CELL_STYLES.map((s) => s.group)),
).map((name) => ({
  name,
  columns: name === 'Color, DateTime and Other Cell Type Style' ? 5 : 6,
  styles: CELL_STYLES.filter((s) => s.group === name).map((style) => ({
    ...style,
    preview: style.preview ?? style.display ?? style.name,
  })),
}));
