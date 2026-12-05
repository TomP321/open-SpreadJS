import { recordView, type GCRoot } from '../core-internals.ts';
import { type TableElementStyle, BORDER_KEYS } from './table-element-style.ts';
import { PIVOT_STYLE_ELEMENTS } from './pivot-style-elements.ts';

/** Builds the theme through the public `PivotTableTheme`/`PivotTableStyle` API. */
export function buildPivotTheme(
  gc: unknown,
  name: string,
  styles: Record<string, TableElementStyle>,
  sizes: Record<string, number> = {},
): unknown {
  // The paired core namespace is supplied dynamically by the Designer.
  const core = gc as GCRoot;
  const sheets = core.Spread.Sheets;
  const pivot = core.Spread.Pivot;
  const LineBorderCtor = sheets.LineBorder;
  if (!pivot?.PivotTableTheme || !pivot?.PivotTableStyle || !LineBorderCtor)
    throw new Error('NotImplemented: GC.Spread.Pivot.PivotTableTheme');
  const theme = recordView(new pivot.PivotTableTheme());
  theme.name(name);
  for (const element of PIVOT_STYLE_ELEMENTS) {
    const stored = styles[element.key];
    if (!stored) continue;
    const [left, right, top, bottom, horizontal, vertical] = BORDER_KEYS.map(
      (key) =>
        new LineBorderCtor(
          stored.borders[key].color,
          stored.borders[key].style,
        ),
    );
    const style = new pivot.PivotTableStyle(
      stored.backColor,
      stored.foreColor,
      `${stored.italic ? 'italic' : 'normal'} ${stored.bold ? 'bold' : 'normal'} ${stored.size} ${stored.family}`,
      left,
      right,
      top,
      bottom,
      horizontal,
      vertical,
    );
    style.fontStyle = stored.italic ? 'italic' : 'normal';
    style.fontWeight = stored.bold ? 'bold' : 'normal';
    style.fontSize = stored.size;
    style.fontFamily = stored.family;
    // Each catalog key identifies a theme style setter, not a statically known member.
    (theme[element.key] as (value: unknown) => unknown)(style);
  }
  // Stripe size keys likewise identify numeric setters on the theme.
  for (const [key, value] of Object.entries(sizes))
    (theme[key] as (size: number) => unknown)(value);
  return theme;
}
