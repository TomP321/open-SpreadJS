import { bool, type RecordValue } from './common.ts';
import { child, children, parseXml, type XmlNode } from './xml.ts';
import { builtinFormats } from './style-formats.ts';
import { defaultTheme, readColor } from './style-colors.ts';
import { borderStyles, hAligns, vAligns } from './style-enums.ts';
/* TASK 155 punto 10 (probe `.probe/t155/o2.json`, batteria `__runO2`, round trip export→import letto
 * via API pubblica): il componente di riferimento scompone il font importato in quattro proprietà e restituisce
 * QUELLE: `bold 11pt Calibri` diventa `fontSize()="14.6667px"`, `fontWeight()="bold"`,
 * `fontStyle()="normal"`, `fontFamily()="Calibri"`, `font()="normal bold 14.6667px Calibri"`;
 * `20px Arial` → `normal normal 20px Arial`, `italic 12pt "Times New Roman"` →
 * `italic normal 16px 'Times New Roman'`, solo `bold` → `normal bold 14.6667px Calibri` e
 * solo `14pt` → `normal normal 18.6667px Calibri`. Le dimensioni sono in pixel CSS (i punti si
 * moltiplicano per 4/3); le proprietà mancanti nel file provengono dal font Normal del workbook
 * (11pt Calibri = 14.6667px, peso e stile `normal`) e le famiglie con più parole sono tra virgolette. */
const IMPORT_NORMAL_PX = Number(((11 * 4) / 3).toFixed(4)); // 14.6667px, dimensione del font Normal di riferimento
function importedFontSize(value: string): string {
  const n = parseFloat(value);
  if (!Number.isFinite(n) || n <= 0) return `${IMPORT_NORMAL_PX}px`;
  // XLSX `<sz val>` è in punti; si rispetta l'unità se già specificata nel valore.
  let px = n;
  if (!/px$/i.test(value)) px = /pc$/i.test(value) ? n * 16 : n * (4 / 3);
  return `${Number(px.toFixed(4))}px`;
}
function importedFamily(name: string): string {
  let quoted = name;
  if (!/^['"].*['"]$/.test(name) && /\s/.test(name)) quoted = `'${name}'`;
  return quoted;
}
function readFont(n: XmlNode | undefined, theme: string[]): RecordValue {
  if (!n) return {};
  const s: RecordValue = {};
  const name = child(n, 'name')?.attrs.val,
    size = child(n, 'sz')?.attrs.val;
  const bold = child(n, 'b'),
    italic = child(n, 'i');
  if (name) s.fontFamily = importedFamily(name);
  s.fontSize = importedFontSize(size ?? '11');
  s.fontWeight = bold && bool(bold.attrs.val, true) ? 'bold' : 'normal';
  s.fontStyle = italic && bool(italic.attrs.val, true) ? 'italic' : 'normal';
  s.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily ?? 'Calibri'}`;
  const c = readColor(child(n, 'color'), theme);
  if (c) s.foreColor = c;
  if (child(n, 'u'))
    s.textDecoration = child(n, 'u')?.attrs.val === 'double' ? 2 : 1;
  if (child(n, 'strike')) s.textDecoration = Number(s.textDecoration ?? 0) | 4;
  const scheme = child(n, 'scheme')?.attrs.val;
  if (scheme) s.themeFont = scheme === 'major' ? 'Headings' : 'Body';
  return s;
}
function readFill(n: XmlNode | undefined, theme: string[]): RecordValue {
  const p = child(n, 'patternFill');
  const c = readColor(child(p, 'fgColor'), theme);
  return p?.attrs.patternType === 'solid' && c ? { backColor: c } : {};
}
function readBorder(n: XmlNode | undefined, theme: string[]): RecordValue {
  const s: RecordValue = {};
  for (const [xml, key] of [
    ['left', 'borderLeft'],
    ['right', 'borderRight'],
    ['top', 'borderTop'],
    ['bottom', 'borderBottom'],
    ['diagonal', 'diagonalDown'],
  ]) {
    const b = child(n, xml);
    if (!b?.attrs.style) continue;
    const style = borderStyles.indexOf(b.attrs.style);
    s[key] = {
      color: readColor(child(b, 'color'), theme) ?? '#000000',
      style: Math.max(0, style),
    };
    if (xml === 'diagonal') {
      if (bool(n?.attrs.diagonalUp)) s.diagonalUp = s[key];
      if (!bool(n?.attrs.diagonalDown)) delete s[key];
    }
  }
  return s;
}
export interface ReadStyles {
  styles: RecordValue[];
  formats: string[];
  dxfs: RecordValue[];
  theme: string[];
}
export function readStyles(
  xml: string,
  theme: string[] = defaultTheme,
): ReadStyles {
  const root = xml ? parseXml(xml) : undefined;
  const fontNodes = children(child(root, 'fonts'), 'font'),
    fonts = fontNodes.map((n) => readFont(n, theme)),
    fills = children(child(root, 'fills'), 'fill').map((n) =>
      readFill(n, theme),
    ),
    borders = children(child(root, 'borders'), 'border').map((n) =>
      readBorder(n, theme),
    );
  const formats: Record<number, string> = { ...builtinFormats };
  for (const n of children(child(root, 'numFmts'), 'numFmt'))
    formats[+n.attrs.numFmtId] = n.attrs.formatCode;
  const all = children(child(root, 'cellXfs'), 'xf');
  const effectiveFormats: string[] = [];
  const styles = all.map((n) => {
    const a = n.attrs;
    const s: RecordValue = {
      vAlign: 2,
      ...fonts[+(a.fontId ?? 0)],
      ...fills[+(a.fillId ?? 0)],
      ...borders[+(a.borderId ?? 0)],
    };
    // TASK 115 (probe off-fmt.xlsx + dump di importazione `.probe/t115`): un xf di cella con font
    // senza colore viene salvato come automatico ESPLICITO dal riferimento (`getStyle(0,0).foreColor === null`
    // nello stile importato); tali celle non ereditano il colore `Text 1` predefinito, al contrario di
    // quelle senza xf proprio. Usa `foreColor: null` per riprodurre entrambi i comportamenti.
    const fi = +(a.fontId ?? 0);
    if (
      fontNodes[fi] &&
      readColor(child(fontNodes[fi], 'color'), theme) === undefined
    )
      s.foreColor = null;
    const format = formats[+(a.numFmtId ?? 0)] ?? 'General';
    effectiveFormats.push(format);
    if (format !== 'General') s.formatter = format;
    const al = child(n, 'alignment');
    if (al) {
      const a = al.attrs;
      if (a.horizontal) s.hAlign = Math.max(0, hAligns.indexOf(a.horizontal));
      if (a.vertical) s.vAlign = Math.max(0, vAligns.indexOf(a.vertical));
      if (a.wrapText !== undefined) s.wordWrap = bool(a.wrapText);
      if (a.shrinkToFit !== undefined) s.shrinkToFit = bool(a.shrinkToFit);
      if (a.indent) s.textIndent = +a.indent;
      if (a.textRotation) {
        const rotation = +a.textRotation;
        if (rotation === 255) s.textOrientation = 255;
        else s.textOrientation = rotation > 90 ? 90 - rotation : rotation;
      }
    }
    const protection = child(n, 'protection');
    if (protection?.attrs.locked !== undefined)
      s.locked = bool(protection.attrs.locked);
    if (protection?.attrs.hidden !== undefined)
      s.hidden = bool(protection.attrs.hidden);
    if (bool(a.quotePrefix)) s.quotePrefix = true;
    return s;
  });
  // TASK 115 (probe excf): i riempimenti dxf della formattazione condizionale Excel hanno il colore in <bgColor> SENZA patternType
  // (il riferimento lo applica come backColor); i normali riempimenti seguono la semantica rigorosa solid+fgColor.
  const dxfFill = (n: XmlNode | undefined): RecordValue => {
    const p = child(n, 'patternFill');
    const c =
      readColor(child(p, 'fgColor'), theme) ??
      readColor(child(p, 'bgColor'), theme);
    return c ? { backColor: c } : {};
  };
  const dxfs = children(child(root, 'dxfs'), 'dxf').map((n) => ({
    ...readFont(child(n, 'font'), theme),
    ...dxfFill(child(n, 'fill')),
    ...readBorder(child(n, 'border'), theme),
    ...(child(n, 'numFmt')
      ? { formatter: child(n, 'numFmt')!.attrs.formatCode }
      : {}),
  }));
  return {
    styles: styles.length ? styles : [{}],
    formats: effectiveFormats.length ? effectiveFormats : ['General'],
    dxfs,
    theme,
  };
}
