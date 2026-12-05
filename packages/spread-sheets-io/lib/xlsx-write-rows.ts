import {
  address,
  arr,
  normalFormula,
  obj,
  prefixFutureFunctions,
  rangeAddress,
  shiftFormula,
  type IoOptions,
  type RecordValue,
} from './common.ts';
import { escapeXml, tag } from './xml.ts';
import { StyleWriter } from './styles.ts';
import { ownStyle } from './xlsx-write-helpers.ts';
import { spreadsheetText } from './xlsx-common.ts';
export function writeRows(
  s: RecordValue,
  i: number,
  options: IoOptions,
  styles: StyleWriter,
  shared: (s: string) => number,
  sheetNames: Map<string, RecordValue>,
  cells: RecordValue,
  data: RecordValue,
  markDynamic: () => void,
): {
  colXml: string;
  xmlRows: string[];
  sharedRanges: { id: number; row: number; col: number; lastRow: number }[];
  defaults: RecordValue;
} {
  // TASK 108: un workbook con riferimenti a formule condivise nel JSON (`formula:{si:n}` +
  // `sharedFormulas`, struttura dei due `toJSON` dopo il raggruppamento via `setFormula`) deve
  // esportare come il riferimento: risolvere ogni riferimento rispetto alla formula principale prima di scriverlo.
  const sharedDefs = obj(s.sharedFormulas);
  const rowStyles = obj(data.rowDataArray),
    colStyles = obj(data.columnDataArray),
    defaultStyle = ownStyle(obj(data.defaultDataNode).style, sheetNames),
    rows = obj(s.rows),
    cols = obj(s.columns),
    rowOutlines = arr(obj(s.rowOutlines).items),
    colOutlines = arr(obj(s.columnOutlines).items),
    defaults = obj(s.defaults);
  const colIndices = new Set([
    ...Object.keys(cols),
    ...Object.keys(colStyles),
    ...Object.keys(colOutlines),
  ]);
  const colXml = [...colIndices]
    .sort((a, b) => +a - +b)
    .map((k) => {
      const c = obj(cols[k]),
        o = obj(colOutlines[+k]);
      let st: number | undefined;
      if (options.includeStyles !== false && colStyles[k])
        st = styles.add({
          ...defaultStyle,
          ...ownStyle(obj(colStyles[k]).style, sheetNames),
        });
      return tag('col', {
        min: +k + 1,
        max: +k + 1,
        width:
          c.size === undefined
            ? undefined
            : Math.floor((Number(c.size) / 7) * 256) / 256,
        customWidth: c.size === undefined ? undefined : 1,
        hidden: c.visible === false ? 1 : undefined,
        style: st,
        outlineLevel:
          o.level === undefined ? undefined : Math.max(0, Number(o.level) + 1),
        collapsed: o.collapsed ? 1 : undefined,
      });
    })
    .join('');
  const rowIndices = new Set([
    ...Object.keys(cells),
    ...Object.keys(rows),
    ...Object.keys(rowStyles),
    ...Object.keys(rowOutlines),
  ]);
  const xmlRows: string[] = [];
  const sharedMasters = new Map<
      string,
      { id: number; row: number; col: number; lastRow: number }
    >(),
    sharedRanges: { id: number; row: number; col: number; lastRow: number }[] =
      [];
  // TASK 119: cache della fusione degli stili e della ricerca xf. Il JSON delle celle del nostro toJSON condivide
  // un record di stile per formato distinto; l'identità di (cellStyle, rowOwn, colOwn) individua univocamente
  // lo stile base combinato e il suo ID xf, con lo stesso risultato di spread + key() per cella.
  const EMPTY_STYLE: RecordValue = Object.freeze({});
  const ownMemo = new WeakMap<object, RecordValue>(),
    colOwnMemo = new Map<string, RecordValue>();
  const ownCached = (v: unknown): RecordValue => {
    if (v === undefined || v === null) return EMPTY_STYLE;
    if (typeof v !== 'object') return ownStyle(v, sheetNames);
    const o = v;
    let hit = ownMemo.get(o);
    if (hit === undefined) {
      hit = ownStyle(o, sheetNames);
      ownMemo.set(o, hit);
    }
    return hit;
  };
  const inherited = Object.keys(defaultStyle).some((k) => k !== 'themeFont')
    ? defaultStyle
    : {};
  const mergedCache = new Map<
    object,
    Map<RecordValue, Map<RecordValue, RecordValue>>
  >();
  const undefinedLink = new WeakMap<object, RecordValue>(),
    definedLink = new WeakMap<object, RecordValue>();
  for (const rk of [...rowIndices].sort((a, b) => +a - +b)) {
    const r = +rk,
      info = obj(rows[rk]),
      o = obj(rowOutlines[r]),
      rowStyle = ownCached(obj(rowStyles[rk]).style),
      xmlCells: string[] = [];
    for (const [ck, raw] of Object.entries(obj(cells[rk])).sort(
      ([a], [b]) => +a - +b,
    )) {
      const c = +ck,
        cell = obj(raw);
      let value = cell.value;
      // Il font implicito Body del tema del core è predefinito, non uno stile diretto della cella:
      // renderlo esplicito sovrascriverebbe i font delle tabelle e Arial esplicito.
      let style: RecordValue,
        explicit: RecordValue,
        styleShared = false;
      if (options.includeStyles === false) {
        style = {};
        explicit = {};
      } else {
        const colOwn =
          colOwnMemo.get(ck) ??
          (colOwnMemo.set(ck, ownCached(obj(colStyles[ck]).style)),
          colOwnMemo.get(ck)!);
        const cellStyle =
          cell.style !== undefined &&
          cell.style !== null &&
          typeof cell.style === 'object'
            ? cell.style
            : undefined;
        let base: RecordValue | undefined;
        if (cellStyle !== undefined) {
          base = mergedCache.get(cellStyle)?.get(rowStyle)?.get(colOwn);
          if (base === undefined) {
            explicit = { ...colOwn, ...rowStyle, ...ownCached(cellStyle) };
            base = { ...inherited, ...explicit };
            if (
              (explicit.font || explicit.fontFamily) &&
              explicit.themeFont === undefined
            )
              delete base.themeFont;
            let l1 = mergedCache.get(cellStyle);
            if (!l1) {
              l1 = new Map();
              mergedCache.set(cellStyle, l1);
            }
            let l2 = l1.get(rowStyle);
            if (!l2) {
              l2 = new Map();
              l1.set(rowStyle, l2);
            }
            l2.set(colOwn, base);
          }
        }
        if (base === undefined) {
          explicit = { ...colOwn, ...rowStyle, ...ownCached(cell.style) };
          style = { ...inherited, ...explicit };
          if (
            (explicit.font || explicit.fontFamily) &&
            explicit.themeFont === undefined
          )
            delete style.themeFont;
        } else {
          style = base;
          styleShared = true;
        }
      }
      // saveAsView: i formati basati su formule/template non hanno equivalente in Excel, quindi
      // il testo visualizzato sostituisce il valore grezzo (misurato sull'export di riferimento).
      if (
        options.saveAsView &&
        value !== undefined &&
        typeof options.displayText === 'function' &&
        /^=|\{\{[^}]*=/.test(String(style.formatter ?? ''))
      )
        value = options.displayText(i, r, c);
      const d =
        typeof value === 'string'
          ? /^\/OADate\(([-\d.]+)\)\/$/.exec(value)
          : null;
      if (d) {
        value = +d[1];
        if (!style.formatter) {
          if (styleShared) {
            style = { ...style };
            styleShared = false;
          }
          style.formatter = 'M/d/yyyy';
        }
      }
      // Il JSON del workbook contiene testo della formula o un oggetto riferimento a formula condivisa.
      let formula: string | RecordValue | undefined =
        options.includeFormulas === false
          ? undefined
          : (cell.formula as string | RecordValue | undefined);
      if (typeof formula === 'object' && formula !== null) {
        const group = obj(sharedDefs[String(formula.si)]);
        formula =
          group.formula === undefined
            ? undefined
            : shiftFormula(
                String(group.formula),
                r - Number(group.baseRow ?? r),
                c - Number(group.baseColumn ?? c),
              );
      }
      // TASK 115: una cella con solo hyperlink (senza valore) richiede comunque `s` per risolvere
      // il colore Hyperlink; non saltarla come vuota (font cella hyperlink di off-obj = tema 10).
      if (
        value === undefined &&
        !formula &&
        !Object.keys(style).length &&
        !obj(cell.hyperlink).url &&
        options.includeEmptyRegionCells !== true
      )
        continue;
      const a: RecordValue = { r: address(r, c) };
      if (options.includeStyles !== false) {
        if (
          obj(cell.hyperlink).url &&
          (style.foreColor === undefined || style.foreColor === null)
        ) {
          // Colore Hyperlink: conserva in cache la copia modificata per stile base, invece dello spread per cella.
          const link =
            style.foreColor === undefined ? undefinedLink : definedLink;
          let hit = link.get(style);
          if (hit === undefined) {
            hit = { ...style, foreColor: 'Hyperlink' };
            link.set(style, hit);
          }
          style = hit;
          styleShared = false;
        }
        const si = styles.add(style);
        if (si) a.s = si;
      }
      let f = '';
      if (formula) {
        formula = prefixFutureFunctions(normalFormula(formula));
        const ai = obj(cell.arrayInfo ?? cell.arrayFormula);
        if (ai.isDynamicArray) {
          a.cm = 1;
          markDynamic();
        }
        if (ai.rowCount && ai.colCount)
          f = tag(
            'f',
            {
              t: 'array',
              ref: rangeAddress({
                row: r,
                col: c,
                rowCount: Number(ai.rowCount),
                colCount: Number(ai.colCount),
              }),
              aca: ai.isDynamicArray ? 1 : undefined,
            },
            escapeXml(formula),
          );
        else if (options.exportSharedFormula !== false) {
          const translated = c + ':' + shiftFormula(formula, -r, -c, true),
            master = sharedMasters.get(translated);
          if (master && master.lastRow === r - 1) {
            master.lastRow = r;
            f = tag('f', { t: 'shared', si: master.id });
          } else {
            const id = sharedRanges.length,
              next = { id, row: r, col: c, lastRow: r };
            sharedMasters.set(translated, next);
            sharedRanges.push(next);
            f = tag(
              'f',
              { t: 'shared', si: id, ref: `__sheetsmith_shared_${id}__` },
              escapeXml(formula),
            );
          }
        } else f = tag('f', {}, escapeXml(formula));
      }
      let v = '';
      switch (true) {
        case typeof value === 'number':
          if (Number.isFinite(value)) v = tag('v', {}, String(value));
          else {
            a.t = 'e';
            v = tag('v', {}, '#NUM!');
          }
          break;
        case typeof value === 'boolean':
          a.t = 'b';
          v = tag('v', {}, value ? '1' : '0');
          break;
        case !!value &&
          typeof value === 'object' &&
          typeof obj(value).error === 'string':
          a.t = 'e';
          v = tag('v', {}, escapeXml(obj(value).error));
          break;
        case value !== undefined && value !== null:
          if (formula) {
            a.t = 'str';
            v = tag('v', {}, escapeXml(spreadsheetText(value)));
          } else {
            a.t = 's';
            v = tag('v', {}, String(shared(spreadsheetText(value))));
          }
          break;
      }
      xmlCells.push(tag('c', a, f + v));
    }
    let st: number | undefined;
    if (options.includeStyles !== false && Object.keys(rowStyle).length)
      st = styles.add({ ...defaultStyle, ...rowStyle });
    xmlRows.push(
      tag(
        'row',
        {
          r: r + 1,
          ht: info.size === undefined ? undefined : Number(info.size) * 0.75,
          customHeight: info.size === undefined ? undefined : 1,
          hidden: info.visible === false ? 1 : undefined,
          s: st,
          customFormat: st === undefined ? undefined : 1,
          outlineLevel:
            o.level === undefined
              ? undefined
              : Math.max(0, Number(o.level) + 1),
          collapsed: o.collapsed ? 1 : undefined,
        },
        xmlCells.join(''),
      ),
    );
  }
  return { colXml, xmlRows, sharedRanges, defaults };
}
