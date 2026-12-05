import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { Style } from '../core-internals.ts';
import { internals, recordView } from '../core-internals.ts';
import { deepClone } from '../config-merge.ts';
import { activeSheet, topCell, currentStyle } from '../commands/actions.ts';
import { selectionBounds } from '../commands/base.ts';
import { paddingFields } from '../designer-state.ts';
import {
  numberCategoryForFormat,
  numberOptionsForFormat,
} from '../dialogs/number-format.ts';

export function buildFormatData(
  d: Designer,
  styleOverride?: Style,
): DialogData {
  const sheet = activeSheet(d);
  const style = styleOverride ?? currentStyle(d);
  // The mask binding is a dynamic core option whose public type does not convey these fields.
  const mask = style.mask as
    | {
        pattern?: unknown;
        placeholder?: unknown;
        excludeLiteral?: unknown;
        excludePlaceholder?: unknown;
      }
    | undefined;
  const { row } = topCell(sheet);
  // The core label options expose dynamic fields not declared on the contract type.
  const label = (style.labelOptions ?? {}) as Record<string, unknown>;
  const labelFont = String(label.font ?? 'normal normal 11pt Calibri');
  const labelMargins = String(label.margin ?? '0')
    .trim()
    .split(/\s+/)
    .map(Number);
  const [marginT = 0, marginR = marginT, marginB = marginT, marginL = marginR] =
    labelMargins;
  const formatterCode = String(style.formatter ?? '');
  const numberOptions = numberOptionsForFormat(formatterCode);
  // Font tab initial state (trial labels: the style list starts with "Normal").
  const weight = String(style.fontWeight ?? '');
  const italic = /italic/i.test(String(style.fontStyle));
  const bold = /bold|[6-9]00/.test(weight);
  const decoration = Number(style.textDecoration ?? 0);
  const underlineIndex = underlineIndexForDecoration(decoration);
  let fontStyle = 'Normal';
  if (bold && italic) fontStyle = 'Bold Italic';
  else if (bold) fontStyle = 'Bold';
  else if (italic) fontStyle = 'Italic';
  let fontSizeText = String(style.fontSize ?? '');
  if (/px$/i.test(fontSizeText))
    fontSizeText = String(
      Math.round(parseFloat(fontSizeText) * 0.75 * 100) / 100,
    ); // 14.6667px -> 11
  fontSizeText = fontSizeText.replace(/pt$/i, '') || '11';
  // Border tab initial state: the trial's logical edges read back from the top-left cell.
  const edgeOf = (
    value: unknown,
  ): { style: number; color: string } | undefined => {
    if (!value) return undefined;
    // Dynamic border slots may contain core LineBorder instances or plain serialized edges.
    const line = value as { style?: number; color?: string };
    return {
      style: Number(line.style ?? 1),
      color: String(line.color ?? '#000'),
    };
  };
  const edges: Record<string, { style: number; color: string } | undefined> = {
    top: edgeOf(style.borderTop),
    bottom: edgeOf(style.borderBottom),
    left: edgeOf(style.borderLeft),
    right: edgeOf(style.borderRight),
    hInside: edgeOf(recordView(style).borderHorizontal),
    vInside: edgeOf(recordView(style).borderVertical),
    diagonalUp: edgeOf(style.diagonalUp),
    diagonalDown: edgeOf(style.diagonalDown),
  };
  const firstEdge = Object.values(edges).find((edge) => edge !== undefined);
  const radiusCorners = String(style.borderRadius ?? '')
    .trim()
    .split(/\s+/)
    .map((v) => Math.max(0, Math.round(Number(v) || 0)));
  while (radiusCorners.length < 4) radiusCorners.push(radiusCorners[0] ?? 0);
  // Shorthand order is tl tr br bl; the dialog state order is TL TR BL BR.
  const dialogCorners = [
    radiusCorners[0],
    radiusCorners[1],
    radiusCorners[3],
    radiusCorners[2],
  ];
  const selection = selectionBounds(sheet);
  return {
    category: numberCategoryForFormat(formatterCode),
    formatCode: formatterCode,
    decimals: numberOptions.decimals,
    separator: numberOptions.separator,
    negative: numberOptions.negative,
    symbol: numberOptions.symbol,
    type: numberOptions.type,
    locale: numberOptions.locale,
    sample: sheet.getText(row, topCell(sheet).col),
    sampleValue: sheet.getValue(row, topCell(sheet).col),
    hAlign: style.hAlign ?? 3,
    vAlign: style.vAlign ?? 0,
    indent: style.textIndent ?? 0,
    orientation: style.textOrientation ?? 0,
    wrapText: !!style.wordWrap,
    shrinkToFit: !!style.shrinkToFit,
    verticalText: !!style.isVerticalText,
    showEllipsis: !!style.showEllipsis,
    textDirection: style.textDirection ?? undefined,
    mergeCells: !!internals(sheet).getSpan(row, topCell(sheet).col),
    fontFamily: style.fontFamily ?? 'Calibri',
    fontStyle,
    fontSize: fontSizeText,
    fontWeight: weight || 'normal',
    underlineIndex,
    strikethrough: !!(decoration & 2),
    color: style.foreColor ?? '#000000',
    border: {
      edges,
      style: firstEdge?.style ?? 1,
      color: firstEdge?.color ?? '#000',
      radiusMode: 'outer',
      corners: dialogCorners,
      linked: dialogCorners.every((v) => v === dialogCorners[0]),
    },
    selectionMulti: selection.rowCount > 1 || selection.colCount > 1,
    backColor: style.backColor,
    locked: style.locked !== false,
    hidden: !!style.hidden,
    allowEdit: true,
    cellButtons: deepClone(
      Array.isArray(style.cellButtons) ? style.cellButtons : [],
    ),
    ...paddingFields(String(style.cellPadding ?? '0')),
    labelText: String(style.watermark ?? ''),
    labelAlignment: Number(label.alignment ?? 0),
    labelVisibility: Number(label.visibility ?? 2),
    labelFontFamily: labelFont.split(' ').slice(-1)[0] || 'Calibri',
    labelFontSize: (labelFont.match(/([\d.]+)pt/) ?? [, '11'])[1],
    labelBold: /bold|[6-9]00/.test(labelFont),
    labelItalic: /italic|oblique/.test(labelFont),
    labelForeColor: String(label.foreColor ?? '#808080'),
    labelMarginTop: marginT,
    labelMarginRight: marginR,
    labelMarginBottom: marginB,
    labelMarginLeft: marginL,
    decoration: deepClone(style.decoration ?? {}),
    maskPattern: String(mask?.pattern ?? ''),
    maskPlaceholder: String(mask?.placeholder ?? ''),
    maskExcludeLiteral: !!mask?.excludeLiteral,
    maskExcludePlaceholder: !!mask?.excludePlaceholder,
  };
}

function underlineIndexForDecoration(decoration: number): number {
  if (decoration & 8) return 2;
  if (decoration & 32) return 4;
  if (decoration & 16) return 3;
  if (decoration & 1) return 1;
  return 0;
}
