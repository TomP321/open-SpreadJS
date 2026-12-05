import { obj, type RecordValue } from './common.ts';
import { tintColor } from './styles.ts';
import { type IoWorkbook } from './install.ts';
export function applyImportedMetadata(
  book: IoWorkbook,
  json: RecordValue,
  theme: string[],
): void {
  const palette: Record<string, string> = {};
  const names = [
    'Background 1',
    'Text 1',
    'Background 2',
    'Text 2',
    'Accent 1',
    'Accent 2',
    'Accent 3',
    'Accent 4',
    'Accent 5',
    'Accent 6',
    'Hyperlink',
    'Followed Hyperlink',
  ];
  names.forEach((name, i) => {
    palette[name] = '#' + theme[i];
    for (let t = -100; t <= 100; t++)
      palette[name + ' ' + t] = '#' + tintColor(theme[i], t / 100);
  });
  Object.values(obj(json.sheets))
    .map(obj)
    .forEach((raw, i) => {
      // Gli hook dei metadati del solo core non fanno parte dell'interfaccia pubblica IoWorkbook.
      const s = book.getSheet(i) as ReturnType<IoWorkbook['getSheet']> & {
        _ioThemeColors?: Record<string, string>;
        conditionalFormats?: { _xlsxImported: boolean };
        getFormula(row: number, col: number, area?: number): string | null;
      };
      s._ioThemeColors = palette;
      if (s.conditionalFormats) s.conditionalFormats._xlsxImported = true;
      const anchors: {
        row: number;
        col: number;
        rows: number;
        cols: number;
      }[] = [];
      for (const [rk, row] of Object.entries(obj(obj(raw.data).dataTable)))
        for (const [ck, cell] of Object.entries(obj(row))) {
          const a = obj(obj(cell).arrayFormula);
          if (a.rowCount)
            anchors.push({
              row: +rk,
              col: +ck,
              rows: Number(a.rowCount),
              cols: Number(a.colCount),
            });
        }
      if (anchors.length) {
        const get = s.getFormula.bind(s);
        Object.defineProperty(s, 'getFormula', {
          configurable: true,
          value: (r: number, c: number, area?: number) => {
            const own = get(r, c, area);
            if (own || (area !== undefined && area !== 3)) return own;
            const a = anchors.find(
              (a) =>
                r >= a.row &&
                r < a.row + a.rows &&
                c >= a.col &&
                c < a.col + a.cols,
            );
            return a ? get(a.row, a.col, area) : null;
          },
        });
      }
    });
}
