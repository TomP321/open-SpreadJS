import { type TableElementStyle, BORDER_KEYS } from './table-element-style.ts';
import { PIVOT_STYLE_ELEMENTS } from './pivot-style-elements.ts';

/** Builds the theme through the public `PivotTableTheme`/`PivotTableStyle` API. */
export function buildPivotTheme(
  gc: unknown, name: string,
  styles: Record<string, TableElementStyle>,
  sizes: Record<string, number> = {},
): unknown {
  const cast = (value: unknown): Record<string, unknown> => value as Record<string, unknown>;
  const sheets = cast(cast(cast(gc).Spread).Sheets);
  const pivot = cast(cast(cast(gc).Spread).Pivot);
  const LineBorderCtor = sheets.LineBorder as new (color?: string, style?: number) => unknown;
  if (!pivot?.PivotTableTheme || !pivot?.PivotTableStyle || !LineBorderCtor) throw new Error('NotImplemented: GC.Spread.Pivot.PivotTableTheme');
  const theme = cast(new (pivot.PivotTableTheme as new () => unknown)());
  (theme.name as (value?: string) => unknown)(name);
  for (const element of PIVOT_STYLE_ELEMENTS) {
    const stored = styles[element.key];
    if (!stored) continue;
    const borders = BORDER_KEYS.map((key) => new LineBorderCtor(stored.borders[key].color, stored.borders[key].style));
    const style = cast(new (pivot.PivotTableStyle as new (...args: unknown[]) => unknown)(
      stored.backColor, stored.foreColor,
      `${stored.italic ? 'italic' : 'normal'} ${stored.bold ? 'bold' : 'normal'} ${stored.size} ${stored.family}`,
      ...borders,
    ));
    style.fontStyle = stored.italic ? 'italic' : 'normal';
    style.fontWeight = stored.bold ? 'bold' : 'normal';
    style.fontSize = stored.size;
    style.fontFamily = stored.family;
    (theme[element.key] as (value: unknown) => unknown)(style);
  }
  for (const [key, value] of Object.entries(sizes)) (theme[key] as (size: number) => unknown)(value);
  return theme;
}
