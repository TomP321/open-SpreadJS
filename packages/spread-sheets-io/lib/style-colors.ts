import { arr } from './common.ts';
import {
  child,
  descendants,
  escapeXml,
  parseXml,
  tag,
  type XmlNode,
  declaration,
} from './xml.ts';
// Palette del tema Office (esportata dal componente di riferimento in xl/theme/theme1.xml,
// TASK 115 probe off-tbl.xlsx; coincide con `ThemeColors.Office` del core, themes.ts).
// Ordine = indice tema OOXML: lt1, dk1, lt2, dk2, accent1..6, hlink, folHlink.
export const defaultTheme = [
  'FFFFFF',
  '000000',
  'E7E6E6',
  '44546A',
  '5B9BD5',
  'ED7D31',
  'A5A5A5',
  'FFC000',
  '4472C4',
  '70AD47',
  '0563C1',
  '954F72',
];
const colorNames = [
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
const indexed = [
  '000000',
  'FFFFFF',
  'FF0000',
  '00FF00',
  '0000FF',
  'FFFF00',
  'FF00FF',
  '00FFFF',
  '000000',
  'FFFFFF',
  'FF0000',
  '00FF00',
  '0000FF',
  'FFFF00',
  'FF00FF',
  '00FFFF',
  '800000',
  '008000',
  '000080',
  '808000',
  '800080',
  '008080',
  'C0C0C0',
  '808080',
  '9999FF',
  '993366',
  'FFFFCC',
  'CCFFFF',
  '660066',
  'FF8080',
  '0066CC',
  'CCCCFF',
  '000080',
  'FF00FF',
  'FFFF00',
  '00FFFF',
  '800080',
  '800000',
  '008080',
  '0000FF',
  '00CCFF',
  'CCFFFF',
  'CCFFCC',
  'FFFF99',
  '99CCFF',
  'FF99CC',
  'CC99FF',
  'FFCC99',
  '3366FF',
  '33CCCC',
  '99CC00',
  'FFCC00',
  'FF9900',
  'FF6600',
  '666699',
  '969696',
  '003366',
  '339966',
  '003300',
  '333300',
  '993300',
  '993366',
  '333399',
  '333333',
];
export function readTheme(xml: string): string[] {
  if (!xml) return [...defaultTheme];
  const n = descendants(parseXml(xml), 'clrScheme')[0];
  if (!n) return [...defaultTheme];
  const slots = [
    'lt1',
    'dk1',
    'lt2',
    'dk2',
    'accent1',
    'accent2',
    'accent3',
    'accent4',
    'accent5',
    'accent6',
    'hlink',
    'folHlink',
  ];
  return slots.map((slot, i) => {
    const c = child(n, slot)?.children[0];
    return c?.attrs.lastClr ?? c?.attrs.val ?? defaultTheme[i];
  });
}
/** La tinta OOXML modifica la luminanza HSL, preservando tonalità e saturazione. */
export function tintColor(rgb: string, tint: number): string {
  const parts = rgb.match(/.{2}/g)!.map((x) => parseInt(x, 16) / 255),
    max = Math.max(...parts),
    min = Math.min(...parts),
    d = max - min;
  let l = (max + min) / 2,
    h = 0,
    s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === parts[0]) h = ((parts[1] - parts[2]) / d) % 6;
    else if (max === parts[1]) h = (parts[2] - parts[0]) / d + 2;
    else h = (parts[0] - parts[1]) / d + 4;
    h = (h / 6 + 1) % 1;
  }
  l = tint < 0 ? l * (1 + tint) : l + (1 - l) * tint;
  const a = s * Math.min(l, 1 - l),
    f = (n: number) => {
      const k = (n + h * 12) % 12;
      return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
  return [f(0), f(8), f(4)]
    .map((x) =>
      Math.round(x * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase();
}
export function readColor(
  n: XmlNode | undefined,
  theme: string[] = defaultTheme,
): string | undefined {
  if (!n) return undefined;
  const a = n.attrs;
  let rgb = a.rgb?.slice(-6);
  if (rgb === undefined) {
    if (a.theme !== undefined) rgb = theme[+a.theme];
    else if (a.indexed !== undefined) rgb = indexed[+a.indexed];
  }
  if (!rgb) return undefined;
  if (a.tint) rgb = tintColor(rgb, +a.tint);
  return '#' + rgb.toLowerCase();
}
export function colorXml(
  value: unknown,
  theme: string[] = defaultTheme,
  name = 'color',
): string {
  const color = String(value ?? '#000000').trim();
  const idx = colorNames.findIndex(
    (s) => color === s || color.startsWith(s + ' '),
  );
  if (idx >= 0) {
    const t = color.slice(colorNames[idx].length).trim();
    return tag(name, { theme: idx, tint: t ? +t / 100 : undefined });
  }
  let rgb = color.replace(/^#/, '');
  if (/^[a-f\d]{3}$/i.test(rgb))
    rgb = rgb
      .split('')
      .map((x) => x + x)
      .join('');
  if (!/^[a-f\d]{6,8}$/i.test(rgb)) {
    const named: Record<string, string> = {
      black: '000000',
      white: 'ffffff',
      red: 'ff0000',
      green: '008000',
      blue: '0000ff',
      yellow: 'ffff00',
      gray: '808080',
      grey: '808080',
      orange: 'ffa500',
      purple: '800080',
      transparent: 'ffffff',
    };
    rgb = named[color.toLowerCase()] ?? '';
    const m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(color);
    if (m)
      rgb = m
        .slice(1, 4)
        .map((x) =>
          Math.max(0, Math.min(255, +x)).toString(16).padStart(2, '0'),
        )
        .join('');
    if (!rgb) throw new Error(`NotImplemented: XLSX CSS colour ${color}`);
  }
  void theme;
  return tag(name, { rgb: (rgb.length === 6 ? 'FF' : '') + rgb.toUpperCase() });
}
export function themeXml(colors: string[] = defaultTheme): string {
  const slots = [
    'lt1',
    'dk1',
    'lt2',
    'dk2',
    'accent1',
    'accent2',
    'accent3',
    'accent4',
    'accent5',
    'accent6',
    'hlink',
    'folHlink',
  ];
  return (
    declaration +
    tag(
      'a:theme',
      {
        'xmlns:a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
        name: 'Sheetsmith',
      },
      tag(
        'a:themeElements',
        {},
        tag(
          'a:clrScheme',
          { name: 'Sheetsmith' },
          slots
            .map((s, i) =>
              tag('a:' + s, {}, tag('a:srgbClr', { val: colors[i] })),
            )
            .join(''),
        ) +
          tag(
            'a:fontScheme',
            { name: 'Sheetsmith' },
            ['major', 'minor']
              .map((s) =>
                tag(
                  `a:${s}Font`,
                  {},
                  tag('a:latin', {
                    typeface: s === 'minor' ? 'Calibri' : 'Cambria',
                  }) +
                    tag('a:ea', { typeface: '' }) +
                    tag('a:cs', { typeface: '' }),
                ),
              )
              .join(''),
          ) +
          tag(
            'a:fmtScheme',
            { name: 'Sheetsmith' },
            tag('a:fillStyleLst') +
              tag('a:lnStyleLst') +
              tag('a:effectStyleLst') +
              tag('a:bgFillStyleLst'),
          ),
      ),
    )
  );
}
void arr;
void escapeXml;
