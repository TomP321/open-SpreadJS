import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { Style } from '../core-internals.ts';
import { internals } from '../core-internals.ts';
import { deepClone } from '../config-merge.ts';
import { activeSheet, topCell, currentStyle } from '../commands/actions.ts';
import { selectionBounds } from '../commands/base.ts';
import { paddingFields } from '../designer-state.ts';
import { numberCategoryForFormat, numberOptionsForFormat } from '../dialogs/number-format.ts';

export function buildFormatData(d: Designer, styleOverride?: Style): DialogData {
  const sheet = activeSheet(d);
  const style = styleOverride ?? currentStyle(d);
  const mask = style.mask as { pattern?: unknown; placeholder?: unknown; excludeLiteral?: unknown; excludePlaceholder?: unknown } | undefined;
  const { row } = topCell(sheet);
  const label = (style.labelOptions ?? {}) as Record<string, unknown>;
  const labelFont = String(label.font ?? 'normal normal 11pt Calibri');
  const labelMargins = String(label.margin ?? '0').trim().split(/\s+/).map(Number);
  const [marginT = 0, marginR = marginT, marginB = marginT, marginL = marginR] = labelMargins;
  const formatterCode = String(style.formatter ?? '');
  const numberOptions = numberOptionsForFormat(formatterCode);
  // Font tab initial state (trial labels: the style list starts with "Normal").
  const weight = String(style.fontWeight ?? '');
  const italic = /italic/i.test(String(style.fontStyle));
  const bold = /bold|[6-9]00/.test(weight);
  const decoration = Number(style.textDecoration ?? 0);
  const underlineIndex = decoration & 8 ? 2 : decoration & 32 ? 4 : decoration & 16 ? 3 : decoration & 1 ? 1 : 0;
  let fontSizeText = String(style.fontSize ?? '');
  if (/px$/i.test(fontSizeText)) fontSizeText = String(Math.round(parseFloat(fontSizeText) * 0.75 * 100) / 100); // 14.6667px -> 11
  fontSizeText = fontSizeText.replace(/pt$/i, '') || '11';
  // Border tab initial state: the trial's logical edges read back from the top-left cell.
  const edgeOf = (value: unknown): { style: number; color: string } | undefined => {
    if (!value) return undefined;
    const line = value as { style?: number; color?: string };
    return { style: Number(line.style ?? 1), color: String(line.color ?? '#000') };
  };
  const edges: Record<string, { style: number; color: string } | undefined> = {
    top: edgeOf(style.borderTop), bottom: edgeOf(style.borderBottom), left: edgeOf(style.borderLeft), right: edgeOf(style.borderRight),
    hInside: edgeOf((style as Record<string, unknown>).borderHorizontal), vInside: edgeOf((style as Record<string, unknown>).borderVertical), diagonalUp: edgeOf(style.diagonalUp), diagonalDown: edgeOf(style.diagonalDown),
  };
  const firstEdge = Object.values(edges).find((edge) => edge !== undefined);
  const radiusCorners = String(style.borderRadius ?? '').trim().split(/\s+/).map((v) => Math.max(0, Math.round(Number(v) || 0)));
  while (radiusCorners.length < 4) radiusCorners.push(radiusCorners[0] ?? 0);
  // Shorthand order is tl tr br bl; the dialog state order is TL TR BL BR.
  const dialogCorners = [radiusCorners[0], radiusCorners[1], radiusCorners[3], radiusCorners[2]];
  const selection = selectionBounds(sheet);
  return {
    category: numberCategoryForFormat(formatterCode), formatCode: formatterCode,
    decimals: numberOptions.decimals, separator: numberOptions.separator, negative: numberOptions.negative,
    symbol: numberOptions.symbol, type: numberOptions.type, locale: numberOptions.locale,
    sample: sheet.getText(row, topCell(sheet).col), sampleValue: sheet.getValue(row, topCell(sheet).col),
    hAlign: style.hAlign ?? 3, vAlign: style.vAlign ?? 0, indent: style.textIndent ?? 0,
    orientation: style.textOrientation ?? 0, wrapText: !!style.wordWrap, shrinkToFit: !!style.shrinkToFit,
    verticalText: !!style.isVerticalText, showEllipsis: !!style.showEllipsis,
    textDirection: style.textDirection ?? undefined,
    mergeCells: !!internals(sheet).getSpan(row, topCell(sheet).col), fontFamily: style.fontFamily ?? 'Calibri',
    fontStyle: bold && italic ? 'Bold Italic' : bold ? 'Bold' : italic ? 'Italic' : 'Normal', fontSize: fontSizeText, fontWeight: weight || 'normal',
    underlineIndex, strikethrough: !!(decoration & 2), color: style.foreColor ?? '#000000',
    border: { edges, style: firstEdge?.style ?? 1, color: firstEdge?.color ?? '#000', radiusMode: 'outer', corners: dialogCorners, linked: dialogCorners.every((v) => v === dialogCorners[0]) },
    selectionMulti: selection.rowCount > 1 || selection.colCount > 1,
    backColor: style.backColor,
    locked: style.locked !== false, hidden: !!style.hidden, allowEdit: true,
    cellButtons: deepClone(Array.isArray(style.cellButtons) ? style.cellButtons : []),
    ...paddingFields(String(style.cellPadding ?? '0')),
    labelText: String(style.watermark ?? ''),
    labelAlignment: Number(label.alignment ?? 0), labelVisibility: Number(label.visibility ?? 2),
    labelFontFamily: labelFont.split(' ').slice(-1)[0] || 'Calibri', labelFontSize: (labelFont.match(/([\d.]+)pt/) ?? [, '11'])[1],
    labelBold: /bold|[6-9]00/.test(labelFont), labelItalic: /italic|oblique/.test(labelFont), labelForeColor: String(label.foreColor ?? '#808080'),
    labelMarginTop: marginT, labelMarginRight: marginR, labelMarginBottom: marginB, labelMarginLeft: marginL,
    decoration: deepClone(style.decoration ?? {}),
    maskPattern: String(mask?.pattern ?? ''), maskPlaceholder: String(mask?.placeholder ?? ''),
    maskExcludeLiteral: !!mask?.excludeLiteral, maskExcludePlaceholder: !!mask?.excludePlaceholder,
  };
}
