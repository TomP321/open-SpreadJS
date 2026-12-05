import type { DialogData } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';

/** The Format Cells dialog's current-tab record for one plain style record. */
export function formatDataForStyle(
  base: DialogData,
  style?: Record<string, unknown>,
): DialogData {
  const target = recordView({ ...base });
  if (!style) return target;
  const source = recordView(style);
  const font = String(source.font ?? '');
  const size = String(source.fontSize ?? '');
  const decoration = Number(source.textDecoration ?? 0);
  if (source.backColor !== undefined) target.backColor = source.backColor;
  if (source.foreColor !== undefined) target.color = source.foreColor;
  if (source.fontFamily || font)
    target.fontFamily = String(
      source.fontFamily ?? /[\w\s-]+$/.exec(font)?.[0] ?? 'Calibri',
    );
  if (size)
    target.fontSize = size
      .replace(/pt$/i, '')
      .replace(/px$/i, (px: string) => String(Number(px.slice(0, -2)) * 0.75));
  if (source.fontWeight !== undefined || font) {
    const bold = /bold|[6-9]00/.test(String(source.fontWeight ?? font));
    const italic = /italic|oblique/.test(String(source.fontStyle ?? font));
    switch (true) {
      case bold && italic:
        target.fontStyle = 'Bold Italic';
        break;
      case bold:
        target.fontStyle = 'Bold';
        break;
      case italic:
        target.fontStyle = 'Italic';
        break;
      default:
        target.fontStyle = 'Normal';
    }
  }
  if (source.textDecoration !== undefined) {
    switch (true) {
      case !!(decoration & 8):
        target.underlineIndex = 2;
        break;
      case !!(decoration & 32):
        target.underlineIndex = 4;
        break;
      case !!(decoration & 16):
        target.underlineIndex = 3;
        break;
      default:
        target.underlineIndex = decoration & 1 ? 1 : 0;
    }
    target.strikethrough = !!(decoration & 2);
  }
  // DialogData is untyped at the template boundary; border and its edges are BorderTab records.
  const borderState = recordView({ ...((target.border as object) ?? {}) });
  const edgeMap = recordView({ ...((borderState.edges as object) ?? {}) });
  const keys: [string, string][] = [
    ['left', 'Left'],
    ['right', 'Right'],
    ['top', 'Top'],
    ['bottom', 'Bottom'],
    ['horizontal', 'Horizontal'],
    ['vertical', 'Vertical'],
  ];
  for (const [, suffix] of keys) {
    const border = source[`border${suffix}`];
    if (border === undefined || border === null) continue;
    // Style records carry border objects under dynamic keys, outside the static style type.
    const line = recordView(border as object);
    let edgeKey: string;
    switch (suffix) {
      case 'Horizontal':
        edgeKey = 'hInside';
        break;
      case 'Vertical':
        edgeKey = 'vInside';
        break;
      default:
        edgeKey = suffix.toLowerCase();
    }
    edgeMap[edgeKey] = Number(line.style)
      ? { style: Number(line.style), color: String(line.color ?? '#000000') }
      : null;
  }
  borderState.edges = edgeMap;
  target.border = borderState;
  target.font = undefined;
  target.cellButtons = undefined;
  return target;
}
