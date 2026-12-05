import { readStyles } from './style-reader.ts';
import { obj, type RecordValue } from './common.ts';
import {
  child,
  children,
  elements,
  parseXml,
  section,
  tag,
  declaration,
} from './xml.ts';
import { MAIN } from './zip.ts';
import { builtinFormats } from './style-formats.ts';
import { defaultTheme, colorXml } from './style-colors.ts';
import { borderStyles, hAligns, vAligns } from './style-enums.ts';
function fontXml(s: RecordValue, theme: string[], dxf = false): string {
  const f = String(s.font ?? '').match(
    /^(.*?)\s*(\d+(?:\.\d+)?)(px|pt)\s+(.+)$/,
  );
  const family = s.fontFamily ?? f?.[4];
  let size: number | undefined;
  if (s.fontSize)
    size =
      parseFloat(String(s.fontSize)) *
      (String(s.fontSize).endsWith('px') ? 0.75 : 1);
  else if (f) size = +f[2] * (f[3] === 'px' ? 0.75 : 1);
  let bold: boolean | undefined;
  if (s.fontWeight !== undefined)
    bold = /bold|[6-9]00/.test(String(s.fontWeight));
  else if (f) bold = /bold|[6-9]00/.test(f[1]);
  let italic: boolean | undefined;
  if (s.fontStyle !== undefined)
    italic = /italic|oblique/.test(String(s.fontStyle));
  else if (f) italic = /italic|oblique/.test(f[1]);
  const t = Number(s.textDecoration ?? 0);
  let sizeXml = '',
    familyXml = '';
  if (size !== undefined) sizeXml = tag('sz', { val: size });
  else if (!dxf) sizeXml = tag('sz', { val: 11 });
  if (family !== undefined) familyXml = tag('name', { val: family });
  else if (!dxf) familyXml = tag('name', { val: 'Calibri' });
  const underline = t & 2 ? 'double' : 'single',
    scheme = s.themeFont === 'Headings' ? 'major' : 'minor';
  return tag(
    'font',
    {},
    (bold === undefined ? '' : tag('b', { val: +bold })) +
      (italic === undefined ? '' : tag('i', { val: +italic })) +
      sizeXml +
      familyXml +
      (s.foreColor ? colorXml(s.foreColor, theme) : '') +
      (t & 3 ? tag('u', { val: underline }) : '') +
      (t & 4 ? tag('strike') : '') +
      (s.themeFont ? tag('scheme', { val: scheme }) : ''),
  );
}
function fillXml(s: RecordValue, theme: string[]): string {
  return tag(
    'fill',
    {},
    tag(
      'patternFill',
      { patternType: s.backColor ? 'solid' : 'none' },
      s.backColor
        ? colorXml(s.backColor, theme, 'fgColor') +
            tag('bgColor', { indexed: 64 })
        : '',
    ),
  );
}
function borderXml(s: RecordValue, theme: string[], dxf = false): string {
  return tag(
    'border',
    {
      diagonalUp: s.diagonalUp ? 1 : undefined,
      diagonalDown: s.diagonalDown ? 1 : undefined,
    },
    [
      ['left', 'borderLeft'],
      ['right', 'borderRight'],
      ['top', 'borderTop'],
      ['bottom', 'borderBottom'],
      ['diagonal', 'diagonalDown'],
    ]
      .map(([xml, key]) => {
        const b = obj(
          s[key] ?? (xml === 'diagonal' ? s.diagonalUp : undefined),
        );
        if (!Object.keys(b).length) return dxf ? '' : tag(xml);
        return tag(
          xml,
          { style: borderStyles[Number(b.style)] || undefined },
          b.color ? colorXml(b.color, theme) : '',
        );
      })
      .join(''),
  );
}
function key(s: RecordValue): string {
  return JSON.stringify(
    Object.entries(s)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}
export class StyleWriter {
  private fonts: string[] = [];
  private fills: string[] = [];
  private borders: string[] = [];
  private xfs: string[] = [];
  private dxfs: string[] = [];
  private formats: Record<number, string> = {};
  private styles = new Map<string, number>();
  private dxfKeys = new Map<string, number>();
  private original = '';
  private byObject = new WeakMap<object, number>();
  constructor(
    private theme: string[] = defaultTheme,
    xml = '',
  ) {
    this.original = xml;
    // L'asserzione const conserva i tipi delle tuple sezione/elemento/destinazione.
    for (const [sectionName, item, target] of [
      ['fonts', 'font', this.fonts],
      ['fills', 'fill', this.fills],
      ['borders', 'border', this.borders],
      ['cellXfs', 'xf', this.xfs],
      ['dxfs', 'dxf', this.dxfs],
    ] as const)
      target.push(...elements(section(xml, sectionName), item));
    if (xml) {
      const r = readStyles(xml, theme);
      r.styles.forEach((s, i) => this.styles.set(key(s), i));
      for (const n of children(child(parseXml(xml), 'numFmts'), 'numFmt'))
        this.formats[+n.attrs.numFmtId] = n.attrs.formatCode;
    }
    // TASK 115 (off-fmt styles.xml): il font Normal di riferimento (indice 0) è `<sz 11/><color theme="1"/>`+Calibri+minor;
    // mantieni quell'inizializzazione perché le celle senza stile conservino il colore Text-1 dopo la reimportazione.
    if (!this.fonts.length)
      this.fonts.push(
        fontXml({ themeFont: 'Body', foreColor: 'Text 1' }, theme),
      );
    if (!this.fills.length)
      this.fills.push(
        fillXml({}, theme),
        tag('fill', {}, tag('patternFill', { patternType: 'gray125' })),
      );
    if (!this.borders.length) this.borders.push(borderXml({}, theme));
    if (!this.xfs.length)
      this.xfs.push(
        tag(
          'xf',
          { numFmtId: 0, fontId: 0, fillId: 0, borderId: 0, xfId: 0 },
          tag('alignment', { vertical: 'top' }),
        ),
      );
    this.styles.set(key({}), 0);
  }
  private intern(list: string[], xml: string): number {
    const i = list.indexOf(xml);
    if (i >= 0) return i;
    list.push(xml);
    return list.length - 1;
  }
  private formatId(format: unknown): number {
    if (!format || format === 'General') return 0;
    const b = Object.entries(builtinFormats).find(([, f]) => f === format);
    if (b) return +b[0];
    const old = Object.entries(this.formats).find(([, f]) => f === format);
    if (old) return +old[0];
    let id = 164;
    while (this.formats[id] !== undefined) id++;
    this.formats[id] = String(format);
    return id;
  }
  add(s: RecordValue): number {
    // TASK 119: percorso rapido per identità, il writer passa lo STESSO oggetto stile combinato per ogni
    // cella della colonna; key()/intern veniva quindi eseguito 1.000.000 di volte per lo stesso xf.
    const byObj = this.byObject.get(s);
    if (byObj !== undefined) return byObj;
    const k = key(s),
      old = this.styles.get(k);
    if (old !== undefined) {
      this.byObject.set(s, old);
      return old;
    }
    const fontId = this.intern(this.fonts, fontXml(s, this.theme)),
      fillId = this.intern(this.fills, fillXml(s, this.theme)),
      borderId = this.intern(this.borders, borderXml(s, this.theme)),
      numFmtId = this.formatId(s.formatter);
    let rotation = s.textOrientation;
    if (rotation !== undefined && Number(rotation) < 0)
      rotation = 90 - Number(rotation);
    const alignment: RecordValue = {
      horizontal:
        s.hAlign === undefined ? undefined : hAligns[Number(s.hAlign)],
      vertical: vAligns[Number(s.vAlign ?? 0)],
      wrapText: s.wordWrap,
      shrinkToFit: s.shrinkToFit,
      indent: s.textIndent,
      textRotation: rotation,
    };
    const hasAl = Object.values(alignment).some((v) => v !== undefined),
      hasPr = s.locked !== undefined || s.hidden !== undefined;
    const xml = tag(
      'xf',
      {
        numFmtId,
        fontId,
        fillId,
        borderId,
        xfId: 0,
        applyFont: 1,
        applyFill: 1,
        applyBorder: 1,
        applyNumberFormat: 1,
        applyAlignment: hasAl ? 1 : undefined,
        applyProtection: hasPr ? 1 : undefined,
        quotePrefix: s.quotePrefix ? 1 : undefined,
      },
      (hasAl ? tag('alignment', alignment) : '') +
        (hasPr
          ? tag('protection', { locked: s.locked, hidden: s.hidden })
          : ''),
    );
    const id = this.intern(this.xfs, xml);
    this.styles.set(k, id);
    return id;
  }
  dxf(s: RecordValue): number {
    const k = key(s),
      old = this.dxfKeys.get(k);
    if (old !== undefined) return old;
    const body =
      (s.font ||
      s.fontFamily ||
      s.foreColor ||
      s.fontWeight ||
      s.fontStyle ||
      s.fontSize ||
      s.textDecoration
        ? fontXml(s, this.theme, true)
        : '') +
      (s.backColor
        ? fillXml(s, this.theme).replace(
            '<bgColor indexed="64"/>',
            colorXml(s.backColor, this.theme, 'bgColor'),
          )
        : '') +
      (Object.keys(s).some(
        (k) => k.startsWith('border') || k.startsWith('diagonal'),
      )
        ? borderXml(s, this.theme, true)
        : '') +
      (s.formatter
        ? tag('numFmt', {
            numFmtId: this.formatId(s.formatter),
            formatCode: s.formatter,
          })
        : '');
    const id = this.intern(this.dxfs, tag('dxf', {}, body));
    this.dxfKeys.set(k, id);
    return id;
  }
  xml(): string {
    const list = (name: string, items: string[]) =>
      tag(name, { count: items.length }, items.join(''));
    return (
      declaration +
      tag(
        'styleSheet',
        { xmlns: MAIN },
        list(
          'numFmts',
          Object.entries(this.formats).map(([id, formatCode]) =>
            tag('numFmt', { numFmtId: id, formatCode }),
          ),
        ) +
          list('fonts', this.fonts) +
          list('fills', this.fills) +
          list('borders', this.borders) +
          (section(this.original, 'cellStyleXfs') ||
            list('cellStyleXfs', [
              tag(
                'xf',
                { numFmtId: 0, fontId: 0, fillId: 0, borderId: 0 },
                tag('alignment', { vertical: 'top' }),
              ),
            ])) +
          list('cellXfs', this.xfs) +
          (section(this.original, 'cellStyles') ||
            list('cellStyles', [
              tag('cellStyle', { name: 'Normal', xfId: 0, builtinId: 0 }),
            ])) +
          list('dxfs', this.dxfs) +
          (section(this.original, 'tableStyles') ||
            tag('tableStyles', {
              count: 0,
              defaultTableStyle: 'TableStyleMedium2',
              defaultPivotStyle: 'PivotStyleLight16',
            })),
      )
    );
  }
}
