import type { DialogData } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';

/** The Format Cells dialog's current-tab record for one plain style record. */
export function formatDataForStyle(base: DialogData, style?: Record<string, unknown>): DialogData {
  const target = recordView({ ...base });
  if (!style) return target;
  const source = recordView(style);
  const font = String(source.font ?? '');
  const size = String(source.fontSize ?? '');
  const decoration = Number(source.textDecoration ?? 0);
  if (source.backColor !== undefined) target.backColor = source.backColor;
  if (source.foreColor !== undefined) target.color = source.foreColor;
  if (source.fontFamily || font) target.fontFamily = String(source.fontFamily ?? (/[\w\s-]+$/.exec(font)?.[0] ?? 'Calibri'));
  if (size) target.fontSize = size.replace(/pt$/i, '').replace(/px$/i, (px: string) => String(Number(px.slice(0, -2)) * 0.75));
  if (source.fontWeight !== undefined || font) {
    const bold = /bold|[6-9]00/.test(String(source.fontWeight ?? font));
    const italic = /italic|oblique/.test(String(source.fontStyle ?? font));
    target.fontStyle = bold && italic ? 'Bold Italic' : bold ? 'Bold' : italic ? 'Italic' : 'Normal';
  }
  if (source.textDecoration !== undefined) {
    target.underlineIndex = decoration & 8 ? 2 : decoration & 32 ? 4 : decoration & 16 ? 3 : decoration & 1 ? 1 : 0;
    target.strikethrough = !!(decoration & 2);
  }
  // `data.border` is the BorderTab's state object ({ edges, style, color, ... }).
  const borderState = recordView({ ...(target.border as object ?? {}) });
  const edgeMap = recordView({ ...(borderState.edges as object ?? {}) });
  const keys: [string, string][] = [['left', 'Left'], ['right', 'Right'], ['top', 'Top'], ['bottom', 'Bottom'], ['horizontal', 'Horizontal'], ['vertical', 'Vertical']];
  for (const [, suffix] of keys) {
    const border = source[`border${suffix}`];
    if (border === undefined || border === null) continue;
    const line = recordView(border as object);
    const edgeKey = suffix === 'Horizontal' ? 'hInside' : suffix === 'Vertical' ? 'vInside' : suffix.toLowerCase();
    edgeMap[edgeKey] = Number(line.style) ? { style: Number(line.style), color: String(line.color ?? '#000000') } : null;
  }
  borderState.edges = edgeMap;
  target.border = borderState;
  target.font = undefined;
  target.cellButtons = undefined;
  return target;
}
