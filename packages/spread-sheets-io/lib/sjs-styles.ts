import { arr, obj, type RecordValue } from './common.ts';
const styleFields: Record<string, string> = {
  h: 'hAlign',
  v: 'vAlign',
  l: 'locked',
  d: 'hidden',
  w: 'wordWrap',
  i: 'textIndent',
  x: 'textOrientation',
  q: 'shrinkToFit',
};
const fontLists: Record<string, string> = {
  font: 'htmlFonts',
  fontStyle: 'fontStyles',
  fontWeight: 'fontWeights',
  fontSize: 'fontSizes',
  fontFamily: 'fontFamilies',
};
function decodePairs(value: unknown): RecordValue {
  if (typeof value === 'object') return obj(value);
  return Object.fromEntries(
    String(value ?? '')
      .split(',')
      .filter(Boolean)
      .map((p) => {
        const i = p.indexOf(':');
        return [p.slice(0, i), +p.slice(i + 1)];
      }),
  );
}
/** La condivisione dei componenti di stile evita di ripetere la formattazione nei dati delle celle. */
export class SjsStyles {
  data: RecordValue = {
    sharedColors: [],
    commonSharedStrings: [],
    cellXfs: [],
    cellStyleXfs: [],
    sharedObjects: [],
    namedStylesMap: {},
    defaultStyleNames: { defaultTableStyle: 'TableStyleMedium2' },
    originCellXfs: [],
    originNamedStylesXfs: [],
    numFmts: [],
    formatStrings: [],
    fonts: [],
    htmlFonts: [],
    fontStyles: [],
    fontWeights: [],
    fontSizes: [],
    fontFamilies: [],
    fills: ['{"t":0}', '{"t":5}'],
    borderItems: [],
    borders: [],
    dxfs: {},
    tableStyles: {
      n_: 'tableStyles',
      count: 0,
      defaultTableStyle: 'TableStyleMedium2',
      defaultPivotStyle: 'PivotStyleLight16',
    },
  };
  constructor(data?: RecordValue) {
    if (data) this.data = data;
  }
  // Le chiavi di stile SJS supportate identificano array mutabili già presenti nella tabella degli stili.
  private add(key: string, value: unknown): number {
    const list = this.data[key] as unknown[];
    const k = JSON.stringify(value),
      old = list.findIndex((v) => JSON.stringify(v) === k);
    if (old >= 0) return old;
    list.push(value);
    return list.length - 1;
  }
  encode(s: RecordValue): number {
    const out: RecordValue = {};
    if (s.backColor)
      out.c = this.add('fills', this.add('sharedColors', s.backColor));
    const font: RecordValue = {};
    for (const [field, key] of Object.entries({
      f: 'font',
      i: 'fontStyle',
      b: 'fontWeight',
      s: 'fontSize',
      n: 'fontFamily',
    })) {
      if (s[key] !== undefined) font[field] = this.add(fontLists[key], s[key]);
    }
    if (s.foreColor) font.c = this.add('sharedColors', s.foreColor);
    if (s.textDecoration !== undefined) font.u = s.textDecoration;
    if (s.themeFont) font.t = s.themeFont === 'Headings' ? 1 : 0;
    const pairs = (o: RecordValue) =>
      Object.entries(o)
        .map(([k, v]) => k + ':' + v)
        .join(',');
    if (Object.keys(font).length) out.f = this.add('fonts', pairs(font));
    const borders: RecordValue = {};
    for (const [k, name] of Object.entries({
      l: 'borderLeft',
      r: 'borderRight',
      t: 'borderTop',
      b: 'borderBottom',
      d: 'diagonalDown',
      u: 'diagonalUp',
    })) {
      const b = obj(s[name]);
      if (b.style)
        borders[k] = this.add(
          'borderItems',
          JSON.stringify({
            s: b.style,
            c: this.add('sharedColors', b.color ?? '#000000'),
          }),
        );
    }
    if (Object.keys(borders).length)
      out.b = this.add('borders', pairs(borders));
    for (const [k, name] of Object.entries(styleFields))
      if (s[name] !== undefined)
        out[k] = typeof s[name] === 'boolean' ? +s[name] : s[name];
    if (s.formatter) {
      const id = this.add(
        'formatStrings',
        JSON.stringify({
          n: 164 + arr(this.data.formatStrings).length,
          c: s.formatter,
        }),
      );
      out.j = this.add('numFmts', 'f:' + id);
    }
    return this.add('originCellXfs', pairs(out));
  }
  decode(index: number, origin = true): RecordValue {
    const at = (key: string, i: unknown) => arr(this.data[key])[Number(i)],
      fields = decodePairs(at(origin ? 'originCellXfs' : 'cellXfs', index)),
      out: RecordValue = {};
    const json = (value: unknown) =>
      typeof value === 'string' ? obj(JSON.parse(value)) : obj(value);
    if (fields.c !== undefined) {
      const fill = at('fills', fields.c);
      if (typeof fill === 'number') out.backColor = at('sharedColors', fill);
    }
    if (fields.f !== undefined) {
      const font = decodePairs(at('fonts', fields.f));
      for (const [k, name] of Object.entries({
        f: 'font',
        i: 'fontStyle',
        b: 'fontWeight',
        s: 'fontSize',
        n: 'fontFamily',
      }))
        if (font[k] !== undefined) out[name] = at(fontLists[name], font[k]);
      if (font.c !== undefined) out.foreColor = at('sharedColors', font.c);
      if (font.u !== undefined) out.textDecoration = font.u;
      if (font.t !== undefined) out.themeFont = font.t ? 'Headings' : 'Body';
    }
    if (fields.b !== undefined) {
      const borders = decodePairs(at('borders', fields.b));
      for (const [k, name] of Object.entries({
        l: 'borderLeft',
        r: 'borderRight',
        t: 'borderTop',
        b: 'borderBottom',
        d: 'diagonalDown',
        u: 'diagonalUp',
      }))
        if (borders[k] !== undefined) {
          const b = json(at('borderItems', borders[k]));
          out[name] = { style: b.s, color: at('sharedColors', b.c) };
        }
    }
    for (const [k, name] of Object.entries(styleFields))
      if (fields[k] !== undefined)
        out[name] = ['locked', 'hidden', 'wordWrap', 'shrinkToFit'].includes(
          name,
        )
          ? !!fields[k]
          : fields[k];
    if (fields.j !== undefined) {
      const fmt = decodePairs(at('numFmts', fields.j)),
        data = json(at('formatStrings', fmt.f));
      out.formatter = data.c;
    }
    return out;
  }
}
