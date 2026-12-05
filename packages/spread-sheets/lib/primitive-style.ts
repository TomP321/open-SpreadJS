import { instanceProperties } from './not-implemented.ts';
import { clone } from './primitive-clone.ts';
import { styleProperties } from './style-properties.ts';
import { styleArguments, styleJSONOrder } from './style-slot-order.ts';
import { getFont, setFont } from './style-font-state.ts';

/**
 * Descrive la formattazione di una cella. Le proprietà non assegnate restano undefined,
 * così il foglio può risolvere i valori predefiniti e gli altri livelli di stile.
 * Assegna un’istanza di Style a una cella oppure registrala come stile con nome.
 * @example
 * const style = new GC.Spread.Sheets.Style();
 * style.backColor = 'yellow';
 * sheet.setStyle(0, 0, style);
 */
export class Style {
  [key: string]: unknown;
  get font(): unknown {
    return getFont(this);
  }
  set font(value: unknown) {
    setFont(this, value);
  }
  constructor(...values: unknown[]) {
    // The official also accepts a single plain-options argument: new Style({ backColor: 'red', ... }).
    if (
      values.length === 1 &&
      values[0] !== null &&
      typeof values[0] === 'object' &&
      !Array.isArray(values[0]) &&
      !(values[0] instanceof Style)
    ) {
      Object.assign(this, values[0]);
      return;
    }
    values.forEach((value, i) => {
      if (value !== undefined) this[styleArguments[i]] = value;
    });
  }
  clone(): Style {
    return clone(this);
  }
  /**
   * Merges another style's members into this one (trial runtime extra, not declared by the
   * d.ts contract): members this style already defines keep their value; a second truthy
   * argument forces the source members to win (TASK 46 compose probe). Returns undefined;
   * reading members of a missing first argument throws, like the trial.
   */
  compose(style: Style | undefined, override?: unknown): undefined {
    const source = style as Style;
    void source.labelOptions; // trial: `compose()` with no style throws on the first member read
    const sourceJson =
      typeof source.toJSON === 'function' ? source.toJSON() : undefined;
    const force = arguments.length > 1 && Boolean(override);
    if (sourceJson)
      for (const key of Object.keys(sourceJson)) {
        const current = (this as Record<string, unknown>)[key];
        if (force || current === undefined)
          (this as Record<string, unknown>)[key] = sourceJson[key];
      }
    return undefined;
  }
  /** Applies the members of a settings object to this style (trial runtime extra). */
  fromJSON(settings: object): void {
    for (const [key, value] of Object.entries(settings ?? {})) {
      if (typeof value === 'function') continue;
      (this as Record<string, unknown>)[key] = value;
    }
  }
  /** Serialize the style's own defined fields (undefined ones stay out, matching the official
   *  named-style `toJSON()` shape used by `workbook.getNamedStyle(name).toJSON()`). The trial
   *  returns `undefined` for a style without any assigned member (TASK 46 probe). */
  toJSON(): Record<string, unknown> | undefined {
    const out: Record<string, unknown> = {};
    for (const key of styleJSONOrder) {
      if (key === 'font') {
        const font = getFont(this);
        if (font !== undefined) out.font = clone(font);
        continue;
      }
      const value = (this as Record<string, unknown>)[key];
      if (value === undefined) continue;
      out[key] =
        value &&
        typeof value === 'object' &&
        typeof (value as { toJSON?: unknown }).toJSON === 'function'
          ? (value as { toJSON: () => unknown }).toJSON()
          : clone(value);
    }
    return Object.keys(out).length ? out : undefined;
  }
}
// Absent style fields remain undefined, and are distinct from resolved defaults. The trial
// declares none of them on the prototype (they appear only as own data properties once
// assigned), but the public contract declares them, so they exist as accessor pairs
// (`instanceProperties`): a read without an assigned value still yields `undefined`, and an
// assignment shadows the accessor with an own enumerable data property - the trial's shape.
instanceProperties(Style, ...styleProperties, 'quotePrefix');
