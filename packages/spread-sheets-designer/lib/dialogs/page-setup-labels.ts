import { T } from './t.ts';

/* TASK 149 (it enum, page-setup Pagina/Margini/Foglio tabs): the Page Setup field captions and
 * check-box labels are dialog resources (transcribed from the trial) — `?lang=it` translates them. */
const PS_LABELS: Record<string, string> = {
  'Top:': 'marginTop',
  'Header:': 'header',
  'Left:': 'marginLeft',
  'Right:': 'marginRight',
  'Bottom:': 'marginBottom',
  'Footer:': 'footer',
  'Print area:': 'printArea',
  'Rows to repeat at top:': 'rowsToRepeatAtTop',
  'Columns to repeat at left:': 'columnsToRepeatAtLeft',
  Horizontally: 'horizontally',
  Vertically: 'vertically',
  Gridlines: 'gridlines',
  'Show borders': 'showBorders',
  'Black and white': 'blackAndWhite',
  'Row and column headings': 'rowAndColumnHeadings',
  'Different odd and even pages': 'differentOddAndEvenPages',
  'Different first page': 'differentFirstPage',
};
export const psLabel = (label: string): string =>
  T(PS_LABELS[label] ?? label, label);
