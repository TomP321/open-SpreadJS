import type { Worksheet } from './worksheet.ts';
import { Range, Style } from './primitives.ts';
export function copyHtmlStyles(
  s: Worksheet,
  range: Range,
): { declsOf: (style: Style) => string[]; headerDecls: () => string[] } {
  const hAligns = [
    'left',
    'center',
    'right',
    '',
    'centerContinuous',
    'distributed',
    'justify',
  ];
  const vAligns = ['top', 'middle', 'bottom'];
  const pt = (style: Style): string => {
    const raw = String(style.fontSize ?? '');
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return '11.00pt';
    const ptValue = raw.includes('pt') ? n : (n * 72) / 96;
    return `${ptValue.toFixed(2)}pt`;
  };
  const declsOf = (style: Style): string[] => {
    const decl: string[] = [];
    if (style.backColor && style.backColor !== 'white')
      decl.push(`background-color:${style.backColor}`);
    if (style.foreColor && style.foreColor !== 'black')
      decl.push(`color:${style.foreColor}`);
    const italic = style.fontStyle === 'italic' ? 'italic ' : '';
    const weight =
      style.fontWeight === 'bold' || style.fontWeight === '700' ? 'bold ' : '';
    decl.push(
      `font:${italic}${weight}${pt(style)} ${String(style.fontFamily ?? 'Calibri')}`,
    );
    decl.push(`white-space:${style.wordWrap ? 'normal' : 'nowrap'}`);
    decl.push(`vertical-align:${vAligns[Number(style.vAlign ?? 0)] ?? 'top'}`);
    const align = hAligns[Number(style.hAlign ?? 3)] ?? '';
    if (align) decl.push(`text-align:${align}`);
    const formatter = String(style.formatter ?? '');
    if (formatter && formatter !== 'General')
      decl.push(
        `mso-number-format:"${formatter.replace(/([#,.\[\]\*])/g, '\\$1')}"`,
      );
    return decl;
  };
  const headerDecls = (): string[] => {
    const style = s.getActualStyle(range.row, range.col);
    const italic = style.fontStyle === 'italic' ? 'italic ' : '';
    const weight =
      style.fontWeight === 'bold' || style.fontWeight === '700' ? 'bold ' : '';
    return [
      `font:${italic}${weight}${pt(style)} ${String(style.fontFamily ?? 'Calibri')}`,
      'white-space:nowrap',
      'vertical-align:middle',
      'text-align:center',
    ];
  };
  return { declsOf, headerDecls };
}
