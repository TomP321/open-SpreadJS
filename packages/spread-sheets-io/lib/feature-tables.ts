import {
  arr,
  bool,
  normalFormula,
  obj,
  range,
  rangeAddress,
  type RecordValue,
  type Rect,
} from './common.ts';
import {
  child,
  children,
  declaration,
  parseXml,
  tag,
  textOf,
  type XmlNode,
} from './xml.ts';
import { MAIN } from './zip.ts';
import { comparison, escapeFormula } from './feature-formulas.ts';
export function writeAutoFilter(raw: unknown, override?: Rect): string {
  // Il filtro serializzato del core include un intervallo rettangolare.
  const f = obj(raw),
    rect = override ?? (f.range as Rect | undefined);
  if (!rect) return '';
  const conditions = arr(f.filterItemMap)
    .map((item) => {
      const it = obj(item);
      const cs = arr(it.conditions).map(obj);
      const allEquals = cs.every((c) => Number(c.compareType ?? 0) === 0);
      return tag(
        'filterColumn',
        { colId: it.index },
        allEquals
          ? tag(
              'filters',
              {},
              cs.map((c) => tag('filter', { val: c.expected })).join(''),
            )
          : tag(
              'customFilters',
              { and: 0 },
              cs
                .slice(0, 2)
                .map((c) =>
                  tag('customFilter', {
                    operator: comparison[Number(c.compareType ?? 0)],
                    val: c.expected,
                  }),
                )
                .join(''),
            ),
      );
    })
    .join('');
  return tag('autoFilter', { ref: rangeAddress(rect) }, conditions);
}
export function readAutoFilter(
  n: XmlNode | undefined,
  table = false,
): RecordValue | undefined {
  if (!n?.attrs.ref) return undefined;
  let rect = range(n.attrs.ref);
  if (!table && rect.rowCount > 1)
    rect = { ...rect, row: rect.row + 1, rowCount: rect.rowCount - 1 };
  const result: RecordValue = {
    typeName: 'HideRowFilter',
    range: rect,
    showFilterButton: true,
    dialogVisibleInfo: {},
    filteredOutRows: [],
    filterButtonVisibleInfo: Object.fromEntries(
      Array.from({ length: rect.colCount }, (_, i) => [i, true]),
    ),
  };
  const items = children(n, 'filterColumn').map((c) => {
    const filters = child(c, 'filters');
    const vals = filters
      ? children(filters, 'filter')
      : children(child(c, 'customFilters'), 'customFilter');
    return {
      index: +c.attrs.colId,
      conditions: vals.map((v) => ({
        conType: 2,
        compareType: Math.max(
          0,
          comparison.indexOf(v.attrs.operator ?? 'equal'),
        ),
        expected: v.attrs.val,
      })),
    };
  });
  if (items.length) {
    result.filterItemMap = items;
    result.filteredColumns = items.map((x) => x.index);
  }
  return result;
}
export function writeTable(
  raw: unknown,
  id: number,
  warnings: string[],
): string {
  // Il JSON della tabella contiene i quattro campi di Rect al primo livello.
  const t = obj(raw),
    rect = t as unknown as Rect,
    cols = arr(t.columns),
    style = String(t.style ?? 'medium2'),
    hasHeader = t.showHeader !== false,
    hasFooter = t.showFooter === true;
  if (t.layoutStyle)
    warnings.push(`Table ${t.name}: per-column layout styles are not mapped`);
  const cs = cols
    .map((v, i) => {
      const c = obj(v);
      return tag(
        'tableColumn',
        {
          id: c.id ?? i + 1,
          name: c.name ?? 'Column' + (i + 1),
          totalsRowLabel: c.footerValue,
        },
        (c.dataAreaFormula
          ? tag(
              'calculatedColumnFormula',
              {},
              escapeFormula(normalFormula(String(c.dataAreaFormula))),
            )
          : '') +
          (c.footerFormula
            ? tag(
                'totalsRowFormula',
                {},
                escapeFormula(normalFormula(String(c.footerFormula))),
              )
            : ''),
      );
    })
    .join('');
  const footerRows = hasFooter ? 1 : 0;
  return (
    declaration +
    tag(
      'table',
      {
        xmlns: MAIN,
        id,
        name: t.name,
        displayName: t.name,
        ref: rangeAddress(rect),
        headerRowCount: hasHeader ? 1 : 0,
        totalsRowCount: hasFooter ? 1 : undefined,
        totalsRowShown: hasFooter ? 1 : 0,
      },
      (hasHeader
        ? writeAutoFilter(t.rowFilter, {
            ...rect,
            rowCount: rect.rowCount - footerRows,
          })
        : '') +
        tag('tableColumns', { count: cols.length }, cs) +
        tag('tableStyleInfo', {
          name: 'TableStyle' + style[0].toUpperCase() + style.slice(1),
          showFirstColumn: t.highlightFirstColumn === true,
          showLastColumn: t.highlightLastColumn === true,
          showRowStripes: t.bandRows !== false,
          showColumnStripes: t.bandColumns === true,
        }),
    )
  );
}
export function readTable(xml: string, warnings: string[]): RecordValue {
  const n = parseXml(xml),
    a = n.attrs,
    rect = range(a.ref),
    style = child(n, 'tableStyleInfo')?.attrs ?? {},
    showFooter = +(a.totalsRowCount ?? 0) > 0;
  const cols = children(child(n, 'tableColumns'), 'tableColumn').map((c) => {
    const x: RecordValue = { id: +c.attrs.id, name: c.attrs.name };
    const cf = child(c, 'calculatedColumnFormula'),
      tf = child(c, 'totalsRowFormula');
    if (cf) x.dataAreaFormula = normalFormula(textOf(cf));
    if (tf) x.footerFormula = normalFormula(textOf(tf));
    if (c.attrs.totalsRowLabel) x.footerValue = c.attrs.totalsRowLabel;
    if (c.attrs.totalsRowFunction && c.attrs.totalsRowFunction !== 'custom')
      warnings.push(
        `Table totals function ${c.attrs.totalsRowFunction} retained, not mapped`,
      );
    return x;
  });
  const result: RecordValue = {
    name: a.displayName ?? a.name,
    ...rect,
    style: (style.name ?? 'TableStyleMedium2')
      .replace(/^TableStyle/, '')
      .replace(/^./, (s) => s.toLowerCase()),
    columns: cols,
  };
  if (a.headerRowCount === '0') result.showHeader = false;
  if (showFooter) result.showFooter = true;
  if (!bool(style.showRowStripes)) result.bandRows = false;
  if (bool(style.showColumnStripes)) result.bandColumns = true;
  if (bool(style.showFirstColumn)) result.highlightFirstColumn = true;
  if (bool(style.showLastColumn)) result.highlightLastColumn = true;
  const filter = readAutoFilter(child(n, 'autoFilter'), true);
  if (filter) {
    filter.range = {
      ...rect,
      row: rect.row + (a.headerRowCount === '0' ? 0 : 1),
      rowCount:
        rect.rowCount -
        (a.headerRowCount === '0' ? 0 : 1) -
        (showFooter ? 1 : 0),
    };
    filter.tableName = result.name;
    result.rowFilter = filter;
  }
  return result;
}
