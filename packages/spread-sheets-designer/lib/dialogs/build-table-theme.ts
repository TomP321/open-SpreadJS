import { type TableElementStyle, BORDER_KEYS } from './table-element-style.ts';
import { TABLE_STYLE_ELEMENTS } from './table-style-elements.ts';

/** Builds the same object graph through the public `Tables.TableStyle` API. */
export function buildTableTheme(
  gc: unknown, name: string,
  styles: Record<string, TableElementStyle>, sizes: Record<string, number>,
): unknown {
  const cast = (value: unknown): Record<string, unknown> => value as Record<string, unknown>;
  const sheets = cast(cast(cast(gc).Spread).Sheets);
  const Tables = cast(sheets.Tables);
  const LineBorderCtor = sheets.LineBorder as new (color?: string, style?: number) => unknown;
  if (!Tables?.TableTheme || !Tables?.TableStyle || !LineBorderCtor) throw new Error('NotImplemented: GC.Spread.Sheets.Tables.TableTheme');
  const theme = cast(new (Tables.TableTheme as new () => unknown)());
  (theme.name as (value?: string) => unknown)(name);
  for (const element of TABLE_STYLE_ELEMENTS) {
    const stored = styles[element.key];
    if (!stored) continue;
    // Six `LineBorder`s like the trial's dialog: an untouched border keeps style 0.
    const borders = BORDER_KEYS.map((key) => {
      const border = stored.borders[key];
      return new LineBorderCtor(border.color, border.style);
    });
    const style = cast(new (Tables.TableStyle as new (...args: unknown[]) => unknown)(
      stored.backColor, stored.foreColor,
      `${stored.italic ? 'italic' : 'normal'} ${stored.bold ? 'bold' : 'normal'} ${stored.size} ${stored.family}`,
      ...borders,
    ));
    // The trial keeps the four font slots beside the shorthand in the serialised style.
    style.fontStyle = stored.italic ? 'italic' : 'normal';
    style.fontWeight = stored.bold ? 'bold' : 'normal';
    style.fontSize = stored.size;
    style.fontFamily = stored.family;
    (theme[element.key] as (value: unknown) => unknown)(style);
  }
  for (const [key, value] of Object.entries(sizes)) (theme[key] as (size: number) => unknown)(value);
  return theme;
}
