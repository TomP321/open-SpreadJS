import { recordView, type GCRoot } from '../core-internals.ts';
import { type TableElementStyle, BORDER_KEYS } from './table-element-style.ts';
import { TABLE_STYLE_ELEMENTS } from './table-style-elements.ts';

/** Builds the same object graph through the public `Tables.TableStyle` API. */
export function buildTableTheme(
  gc: unknown,
  name: string,
  styles: Record<string, TableElementStyle>,
  sizes: Record<string, number>,
): unknown {
  // The paired core namespace is supplied dynamically by the Designer.
  const core = gc as GCRoot;
  const sheets = core.Spread.Sheets;
  const Tables = sheets.Tables;
  const LineBorderCtor = sheets.LineBorder;
  if (!Tables?.TableTheme || !Tables?.TableStyle || !LineBorderCtor)
    throw new Error('NotImplemented: GC.Spread.Sheets.Tables.TableTheme');
  const theme = recordView(new Tables.TableTheme());
  theme.name(name);
  for (const element of TABLE_STYLE_ELEMENTS) {
    const stored = styles[element.key];
    if (!stored) continue;
    // Six `LineBorder`s like the trial's dialog: an untouched border keeps style 0.
    const [left, right, top, bottom, horizontal, vertical] = BORDER_KEYS.map(
      (key) => {
        const border = stored.borders[key];
        return new LineBorderCtor(border.color, border.style);
      },
    );
    const style = new Tables.TableStyle(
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
    // The trial keeps the four font slots beside the shorthand in the serialised style.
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
