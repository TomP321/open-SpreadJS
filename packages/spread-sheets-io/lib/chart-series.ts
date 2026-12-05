import { obj, range, type RecordValue } from './common.ts';
import { tag } from './xml.ts';
import { escape } from './drawing-common.ts';
/** Valore in cache di una cella nel JSON del foglio (tabella dati indicizzata per riga/colonna come stringhe). */
function cellValue(cells: RecordValue, row: number, col: number): unknown {
  return obj(obj(cells[String(row)])[String(col)]).value;
}
/** Valori del riferimento `Sheet!$A$1:$B$2` (per altri fogli restituisce elementi undefined). */
export function refValues(
  f: string,
  cells: RecordValue,
): { sheet: string; values: unknown[] } | undefined {
  const m =
    /^(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_.]*))!\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?$/.exec(
      f.trim(),
    );
  if (!m) return undefined;
  const rect = range(`${m[3]}${m[4]}${m[5] ? `:${m[5]}${m[6]}` : ''}`);
  const values: unknown[] = [];
  for (let r = rect.row; r < rect.row + rect.rowCount; r++)
    for (let c = rect.col; c < rect.col + rect.colCount; c++)
      values.push(cellValue(cells, r, c));
  return { sheet: m[1] ?? m[2], values };
}
function cacheXml(kind: 'str' | 'num', values: unknown[]): string {
  const pts = values
    .map((v, i) =>
      v === undefined || v === null
        ? ''
        : tag('c:pt', { idx: i }, tag('c:v', {}, escape(v))),
    )
    .join('');
  return kind === 'str'
    ? tag('c:strCache', {}, tag('c:ptCount', { val: values.length }) + pts)
    : tag(
        'c:numCache',
        {},
        tag('c:formatCode', {}, 'General') +
          tag('c:ptCount', { val: values.length }) +
          pts,
      );
}
const refXml = (
  wrapper: string,
  kind: 'str' | 'num',
  f: string,
  values: unknown[],
) => {
  const ref = kind === 'str' ? 'strRef' : 'numRef';
  return `<c:${wrapper}><c:${ref}><c:f>${escape(f)}</c:f>${cacheXml(kind, values)}</c:${ref}></c:${wrapper}>`;
};

/** Un elemento `c:ser` a partire dal record interno della serie in chartSpace. */
interface ChartReference {
  f?: unknown;
}
interface ChartSeries extends RecordValue {
  tx?: { strRef?: ChartReference; txData?: { f?: { formula?: unknown } } };
  cat?: { strRef?: ChartReference; numRef?: ChartReference };
  xVal?: { strRef?: ChartReference; numRef?: ChartReference };
  val?: { strRef?: ChartReference; numRef?: ChartReference };
  yVal?: { numRef?: ChartReference };
}
export function serXml(
  ser: ChartSeries,
  cells: RecordValue,
  scatter: boolean,
): string {
  const tx = String(ser.tx?.strRef?.f ?? ser.tx?.txData?.f?.formula ?? '');
  const catF = String(
    (
      ser.cat?.strRef ??
      ser.cat?.numRef ??
      ser.xVal?.numRef ??
      ser.xVal?.strRef ??
      {}
    ).f ?? '',
  );
  const valF = String(
    (ser.val?.numRef ?? ser.val?.strRef ?? ser.yVal?.numRef ?? {}).f ?? '',
  );
  if (!valF) return '';
  const catRef = catF ? refValues(catF, cells) : undefined;
  const catNum =
    !!catRef &&
    catRef.values.length > 0 &&
    catRef.values.every((v) => v === undefined || typeof v === 'number');
  const valRef = refValues(valF, cells);
  const categoryWrapper = scatter ? 'xVal' : 'cat';
  const categoryKind = catNum ? 'num' : 'str';
  const smoothXml = () => tag('c:smooth', { val: ser.smooth ? 1 : 0 });
  const parts = [
    tag('c:idx', { val: Number(ser.idx ?? 0) }),
    tag('c:order', { val: Number(ser.order ?? 0) }),
    tx
      ? `<c:tx><c:strRef><c:f>${escape(tx)}</c:f>${cacheXml('str', [refValues(tx, cells)?.values[0] ?? tx.replace(/^.*!/, '').replace(/\$/g, '')])}</c:strRef></c:tx>`
      : '',
    catF
      ? refXml(categoryWrapper, categoryKind, catF, catRef?.values ?? [])
      : '',
    refXml(scatter ? 'yVal' : 'val', 'num', valF, valRef?.values ?? []),
    Number(ser.seriesType) === 2 ? smoothXml() : '',
  ];
  return tag('c:ser', {}, parts.join(''));
}
export function axisXml(
  id: number,
  other: number,
  kind: 'cat' | 'val',
): string {
  const inner =
    tag('c:axId', { val: id }) +
    tag('c:scaling', {}, tag('c:orientation', { val: 'minMax' })) +
    tag('c:delete', { val: 0 }) +
    tag('c:axPos', { val: kind === 'cat' ? 'b' : 'l' }) +
    (kind === 'val'
      ? tag(
          'c:majorGridlines',
          {},
          tag(
            'c:spPr',
            {},
            tag(
              'a:ln',
              {},
              tag(
                'a:solidFill',
                {},
                tag(
                  'a:schemeClr',
                  { val: 'tx1' },
                  tag('a:lumMod', { val: 15000 }) +
                    tag('a:lumOff', { val: 85000 }),
                ),
              ) +
                tag('a:headEnd', { type: 'none', w: 'med', len: 'med' }) +
                tag('a:tailEnd', { type: 'none', w: 'med', len: 'med' }),
            ),
          ),
        )
      : '') +
    tag('c:majorTickMark', { val: 'out' }) +
    tag('c:minorTickMark', { val: 'none' }) +
    tag('c:tickLblPos', { val: 'nextTo' }) +
    (kind === 'cat'
      ? tag('c:auto', { val: 1 }) +
        tag('c:lblAlgn', { val: 'ctr' }) +
        tag('c:lblOffset', { val: 100 })
      : '') +
    tag('c:crossAx', { val: other });
  return `<c:${kind}Ax>${inner}</c:${kind}Ax>`;
}
export const hasAxes = (groupType: number) =>
  groupType === 6 || groupType === 8 || groupType === 4 || groupType === 1;
