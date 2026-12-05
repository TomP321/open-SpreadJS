/** SJS è uno ZIP di parti JSON del workbook e dei fogli. Il protocollo pubblico save/open
 * e le osservazioni black-box tramite API pubbliche definiscono lo schema; nessun codice del fornitore. */
import {
  address,
  arr,
  obj,
  relsPath,
  type IoOptions,
  type IoState,
  type RecordValue,
} from './common.ts';
import {
  child,
  children,
  declaration,
  escapeXml,
  parseXml,
  tag,
  textOf,
} from './xml.ts';
import {
  MAIN,
  REL,
  readZip,
  writeZip,
  xmlFile,
  relationships,
  relationshipXml,
} from './zip.ts';
import { defaultTheme, readStyles, StyleWriter, themeXml } from './styles.ts';
import { readXlsx, writeXlsx, type XlsxResult } from './xlsx.ts';
import { SjsStyles } from './sjs-styles.ts';
import {
  toNode,
  fromNode,
  nodeChildren,
  numbers,
  jsonPath,
  xmlPath,
} from './sjs-nodes.ts';
export const sjsVersion = { fileVer: '1.1', proName: 'sjs', proVer: '19.2.5' };
export function writeSjs(
  json: RecordValue,
  options: IoOptions = {},
  state?: IoState,
): { bytes: Uint8Array; warnings: string[] } {
  const xlsx = writeXlsx(
      json,
      { ...options, password: undefined, exportSharedFormula: false },
      state,
    ),
    xml = readZip(xlsx.bytes),
    files: Record<string, string | Uint8Array> = {},
    styles = new SjsStyles();
  const sheets = Object.values(obj(json.sheets))
    .map(obj)
    .sort((a, b) => Number(a.index ?? 0) - Number(b.index ?? 0));
  const styleMap = readStyles(
    xmlFile(xml, 'xl/styles.xml'),
    defaultTheme,
  ).styles.map((s) => styles.encode(s));
  const strings = children(
    parseXml(xmlFile(xml, 'xl/sharedStrings.xml')),
    'si',
  ).map(textOf);
  files['sharedStrings.json'] = JSON.stringify(strings);
  files['styles.json'] = JSON.stringify(styles.data);
  files['theme.json'] = JSON.stringify(sheets[0]?.theme ?? 'Office2007');
  files['docProps/docPropsCore.json'] = '{}';
  files['docProps/docPropsApp.json'] = '{}';
  for (const [path] of Object.entries(xml)) {
    if (!path.endsWith('.xml') && !path.endsWith('.vml')) continue;
    if (
      path === '[Content_Types].xml' ||
      ['xl/styles.xml', 'xl/sharedStrings.xml', 'xl/theme/theme1.xml'].includes(
        path,
      )
    )
      continue;
    const root = parseXml(xmlFile(xml, path)),
      node = toNode(root),
      rels = relationships(xml, path);
    if (rels.length) node.rels = toNode(parseXml(relationshipXml(rels)));
    if (root.name === 'workbook')
      node.lossless = {
        version: sjsVersion,
        ...Object.fromEntries(
          Object.entries(json).filter(
            ([k]) => !['sheets', 'names', 'sheetCount', 'version'].includes(k),
          ),
        ),
      };
    if (root.name === 'worksheet') {
      const index = Object.keys(xml)
          .filter((p) => /^xl\/worksheets\/sheet\d+\.xml$/.test(p))
          .indexOf(path),
        source = sheets[index] ?? {},
        data = nodeChildren(node, 'sheetData')[0];
      const packed: RecordValue = {
        n_: 'sheetData',
        rowCount: source.rowCount ?? 200,
        colCount: source.columnCount ?? 20,
      };
      for (const row of children(child(root, 'sheetData'), 'row')) {
        const r = +(row.attrs.r ?? 1) - 1,
          pr: RecordValue = { r: r + 1 };
        for (const [a, k] of [
          ['ht', 'h'],
          ['hidden', 'hd'],
          ['outlineLevel', 'ol'],
          ['collapsed', 'cl'],
        ])
          if (row.attrs[a] !== undefined) pr[k] = +row.attrs[a];
        if (row.attrs.s !== undefined) pr.e = styleMap[+row.attrs.s];
        for (const c of children(row, 'c')) {
          const col = /^([A-Z]+)/.exec(c.attrs.r)?.[1] ?? 'A';
          let ci = 0;
          for (const ch of col) ci = ci * 26 + ch.charCodeAt(0) - 64;
          const pc: RecordValue = {},
            v = child(c, 'v'),
            raw = textOf(v),
            f = child(c, 'f');
          if (v) {
            switch (c.attrs.t) {
              case 's':
                pc.v = +raw;
                break;
              case 'b':
                pc.b = +raw;
                break;
              case 'e':
                pc.v = { error: raw };
                break;
              case 'str':
                pc.v = strings.push(raw) - 1;
                break;
              default:
                pc.n = +raw;
            }
          }
          if (c.attrs.s !== undefined) pc.e = styleMap[+c.attrs.s];
          if (f) {
            pc.f = textOf(f);
            pc.c = 1;
            if (f.attrs.t === 'array') pc.a = { ...f.attrs };
          }
          pr[ci - 1] = pc;
        }
        packed[r] = pr;
      }
      const items = arr(node.c_);
      items[items.indexOf(data)] = packed;
      const defaults = obj(obj(source.data).defaultDataNode).style;
      node.lossless = {
        ...Object.fromEntries(
          Object.entries(source).filter(
            ([k]) =>
              ![
                'name',
                'data',
                'rows',
                'columns',
                'names',
                'index',
                'order',
              ].includes(k),
          ),
        ),
        defaultStyle: defaults ?? { themeFont: 'Body' },
        rowInfos: source.rows ?? [],
        colInfos: source.columns ?? [],
        definedNames: source.names ?? [],
        selectRanges: Object.entries(obj(source.selections))
          .filter(([k]) => k !== 'length')
          .map(([, v]) => v),
      };
      node.order = index;
    }
    files[jsonPath(path)] = JSON.stringify(node);
  }
  files['sharedStrings.json'] = JSON.stringify(strings);
  return { bytes: writeZip(files), warnings: xlsx.warnings };
}
export function isSjs(files: Record<string, Uint8Array>): boolean {
  return !!files['workbook.json'];
}
export function readSjs(
  bytes: Uint8Array,
  options: IoOptions = {},
): XlsxResult {
  const source = readZip(bytes),
    files: Record<string, string | Uint8Array> = {},
    read = (p: string): unknown =>
      source[p] ? JSON.parse(xmlFile(source, p)) : undefined,
    book = obj(read('workbook.json'));
  if (book.n_ !== 'workbook') throw new Error('Invalid SJS workbook');
  const styles = new SjsStyles(obj(read('styles.json'))),
    theme = read('theme.json') ?? 'Office2007',
    writer = new StyleWriter(defaultTheme),
    strings = arr(read('sharedStrings.json'));
  const styleMap = arr(styles.data.originCellXfs).map((_, i) =>
      writer.add(styles.decode(i)),
    ),
    cellMap = arr(styles.data.cellXfs).map((_, i) =>
      writer.add(styles.decode(i, false)),
    );
  files['xl/theme/theme1.xml'] = themeXml(defaultTheme);
  files['xl/sharedStrings.xml'] =
    declaration +
    tag(
      'sst',
      { xmlns: MAIN, count: strings.length, uniqueCount: strings.length },
      strings
        .map((s) =>
          tag(
            'si',
            {},
            tag(
              't',
              { 'xml:space': 'preserve' },
              escapeXml(typeof s === 'string' ? s : (obj(s).text ?? '')),
            ),
          ),
        )
        .join(''),
    );
  const sheetLossless: RecordValue[] = [];
  for (const path of Object.keys(source)) {
    if (
      !path.endsWith('.json') ||
      ['theme.json', 'styles.json', 'sharedStrings.json'].includes(path)
    )
      continue;
    const node = obj(read(path));
    if (!node.n_) continue;
    const output = xmlPath(path);
    if (node.n_ === 'worksheet') {
      const packed = nodeChildren(node, 'sheetData')[0],
        rows: string[] = [];
      if (!packed) throw new Error('Missing SJS sheet data');
      for (const [rk, row] of numbers(packed)) {
        const cells: string[] = [];
        for (const [ck, cell] of numbers(row)) {
          let styleIndex;
          if (cell.e !== undefined) styleIndex = styleMap[+String(cell.e)];
          else if (cell.s !== undefined) styleIndex = cellMap[+String(cell.s)];
          const attrs: RecordValue = { r: address(+rk, +ck), s: styleIndex };
          let value = '';
          switch (true) {
            case cell.n !== undefined:
              value = tag('v', {}, escapeXml(cell.n));
              break;
            case cell.o !== undefined: {
              value = tag('v', {}, escapeXml(cell.o));
              const s = styles.decode(Number(cell.e ?? 0));
              attrs.s = writer.add({
                ...s,
                formatter: s.formatter ?? 'M/d/yyyy',
              });
              break;
            }
            case cell.b !== undefined:
              attrs.t = 'b';
              value = tag('v', {}, String(cell.b));
              break;
            case cell.v !== undefined:
              if (obj(cell.v).error) {
                attrs.t = 'e';
                value = tag('v', {}, escapeXml(obj(cell.v).error));
              } else {
                attrs.t = 's';
                value = tag('v', {}, escapeXml(cell.v));
              }
              break;
          }
          let formula = '';
          if (cell.f !== undefined)
            formula = tag(
              'f',
              cell.a ? { ...obj(cell.a), t: 'array' } : {},
              escapeXml(cell.f),
            );
          cells.push(tag('c', attrs, formula + value));
        }
        rows.push(
          tag(
            'row',
            {
              r: +rk + 1,
              ht: row.h,
              hidden: row.hd,
              outlineLevel: row.ol,
              collapsed: row.cl,
              s: row.e === undefined ? undefined : styleMap[+String(row.e)],
            },
            cells.join(''),
          ),
        );
      }
      const body = arr(node.c_)
        .map((n) =>
          n === packed ? tag('sheetData', {}, rows.join('')) : fromNode(n),
        )
        .join('');
      files[output] =
        declaration + tag('worksheet', { xmlns: MAIN, 'xmlns:r': REL }, body);
      sheetLossless.push({ ...obj(node.lossless), name: node.name });
    } else files[output] = declaration + fromNode(node);
    if (node.rels) files[relsPath(output)] = declaration + fromNode(node.rels);
  }
  files['xl/styles.xml'] = writer.xml();
  files['_rels/.rels'] = relationshipXml([
    { id: 'rId1', type: REL + '/officeDocument', target: 'xl/workbook.xml' },
  ]);
  files['[Content_Types].xml'] =
    declaration +
    tag(
      'Types',
      { xmlns: 'http://schemas.openxmlformats.org/package/2006/content-types' },
      tag('Default', { Extension: 'xml', ContentType: 'application/xml' }) +
        tag('Default', {
          Extension: 'rels',
          ContentType:
            'application/vnd.openxmlformats-package.relationships+xml',
        }),
    );
  // Le destinazioni delle relazioni VML legacy usano .vml, a differenza delle loro parti JSON.
  for (const path of Object.keys(files).filter((p) => p.endsWith('.rels'))) {
    const root = parseXml(String(files[path]));
    for (const n of children(root, 'Relationship'))
      if (n.attrs.Target?.endsWith('.vml')) {
        const base = path.replace(/_rels\/([^/]+)\.rels$/, '$1');
        const target = new URL(
            n.attrs.Target,
            'https://sjs/' + base,
          ).pathname.slice(1),
          xml = target.replace(/\.vml$/, '.xml');
        if (files[xml]) {
          files[target] = files[xml];
          delete files[xml];
        }
      }
  }
  const result = readXlsx(writeZip(files), options),
    sheets = Object.values(obj(result.json.sheets)).map(obj);
  Object.assign(result.json, obj(book.lossless));
  result.json.version = '19.2.5';
  sheets.forEach((s, i) => {
    const lossless = { ...sheetLossless[i] };
    delete lossless.name;
    const defaultStyle = lossless.defaultStyle;
    delete lossless.defaultStyle;
    if (defaultStyle && options.includeStyles !== false)
      obj(s.data).defaultDataNode = { style: defaultStyle };
    if (lossless.definedNames) s.names = lossless.definedNames;
    for (const k of ['definedNames', 'rowInfos', 'colInfos', 'selectRanges'])
      delete lossless[k];
    Object.assign(s, lossless);
    s.theme = lossless.theme ?? theme;
  });
  return result;
}
