export interface ShapeStyleTilePreset {
  /** Command that applies the style (`shapeStyle1` ... `shapeStyle21`). */
  command: string;
  fill: string;
  line: string;
  text: string;
}

const ACCENTS = [
  '#000000',
  '#4472c4',
  '#ed7d31',
  '#a5a5a5',
  '#ffc000',
  '#5b9bd5',
  '#70ad47',
];
const SHADES = [
  '#000000',
  '#2f528f',
  '#ae5a21',
  '#787878',
  '#bc8c00',
  '#41719c',
  '#507e32',
];

/** Three rows of seven quick styles: outlined (white fill, accent line), solid (accent fill, darker line), solid with a white line. */
export const SHAPE_STYLE_TILES: ShapeStyleTilePreset[] = [
  ...ACCENTS.map((accent, index) => ({
    command: `shapeStyle${index + 1}`,
    fill: '#ffffff',
    line: accent,
    text: '#000000',
  })),
  ...ACCENTS.map((accent, index) => ({
    command: `shapeStyle${index + 8}`,
    fill: accent,
    line: SHADES[index],
    text: '#ffffff',
  })),
  ...ACCENTS.map((accent, index) => ({
    command: `shapeStyle${index + 15}`,
    fill: accent,
    line: '#ffffff',
    text: '#ffffff',
  })),
];

/** Number of the quick-style commands (`shapeStyle1` ... `shapeStyle21`). */
export const SHAPE_STYLE_COUNT = 21;

/** Height of one tile row; the list scrolls by one row and keeps a third, empty row of scroll room as the reference does. */
export const SHAPE_STYLE_ROW_HEIGHT = 66;
