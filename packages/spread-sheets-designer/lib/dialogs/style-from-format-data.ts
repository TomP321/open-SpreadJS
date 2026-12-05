import type { DialogData } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';
import {
  emptyTableElementStyle,
  tableElementStyleFromJSON,
  type TableElementStyle,
} from './TableStyleDialogs.tsx';
import { resolveColor } from './resolve-format-color.ts';

const UNDERLINE_DECORATION = [0, 1, 8, 16, 32];

/** The plain style record the Format Cells dialog produced (trial's key set). */
export function styleFromFormatData(data: DialogData): Record<string, unknown> {
  const source = recordView(data);
  const style: Record<string, unknown> = {};
  // The Fill tab keeps its pick in a `fill` state record (same shape the Format
  // Cells command consumes): a plain colour lands in the style's `backColor`.
  // Palette names (`Accent 4`, …) are resolved to hex so the style applies and
  // the dialog previews paint it identically.
  const fill = recordView(source.fill ?? {});
  const rawBack =
    fill.patternType === undefined || !fill.patternType
      ? fill.bg
      : source.backColor;
  const backColor =
    rawBack === undefined || rawBack === null
      ? undefined
      : resolveColor(String(rawBack));
  if (backColor) style.backColor = backColor;
  if (
    source.color !== undefined &&
    source.color !== null &&
    source.color !== ''
  )
    style.foreColor =
      resolveColor(String(source.color)) ?? String(source.color);
  const fontState = recordView(source.font ?? {});
  const family = String(fontState.family ?? source.fontFamily ?? 'Calibri');
  const styleText = String(fontState.style ?? source.fontStyle ?? 'Normal');
  const size = String(fontState.size ?? source.fontSize ?? '11');
  const underline =
    fontState.underline === undefined
      ? Number(source.underlineIndex ?? 0)
      : Number(fontState.underline);
  const strike =
    fontState.strike === undefined
      ? !!source.strikethrough
      : !!fontState.strike;
  const italic = /italic/i.test(styleText);
  const bold = /bold/i.test(styleText);
  const sizeText = /^\d+(?:\.\d+)?$/.test(size) ? `${size}pt` : size;
  if (family) style.fontFamily = family;
  if (sizeText) style.fontSize = sizeText;
  style.fontStyle = italic ? 'italic' : 'normal';
  style.fontWeight = bold ? 'bold' : 'normal';
  style.font = `${italic ? 'italic' : 'normal'} ${bold ? 'bold' : 'normal'} ${sizeText} ${family}`;
  const decoration = (UNDERLINE_DECORATION[underline] ?? 0) | (strike ? 2 : 0);
  if (decoration) style.textDecoration = decoration;
  const borderState = recordView(source.border ?? {});
  const edges = recordView(borderState.edges ?? {});
  const mapping: [string, string][] = [
    ['left', 'Left'],
    ['right', 'Right'],
    ['top', 'Top'],
    ['bottom', 'Bottom'],
    ['hInside', 'Horizontal'],
    ['vInside', 'Vertical'],
  ];
  for (const [edgeKey, suffix] of mapping) {
    const edge = recordView(edges[edgeKey] ?? {});
    style[`border${suffix}`] = {
      style: Number(edge.style ?? 0),
      ...(edge.color ? { color: String(edge.color) } : {}),
    };
  }
  return style;
}

/** Element style <-> plain style record conversions for the table-style dialog. */
export function elementStyleFromRecord(
  value: Record<string, unknown> | undefined,
): TableElementStyle {
  return value ? tableElementStyleFromJSON(value) : emptyTableElementStyle();
}
