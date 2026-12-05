import type { LineBorder } from '../primitives.ts';
import { instanceProperties } from '../not-implemented.ts';
import { asRecord } from '../object-access.ts';
import { parseFont } from './theme-font.ts';
import type { PivotStyleJSON } from './theme-model.ts';
import { styleJsonMethods } from './theme-style-json.ts';
import { sheetStyleMethods } from './theme-sheet-style.ts';

/**
 * Valori opzionali di colore, bordo, font e decorazioni per uno slot del tema pivot.
 * Il layout risolve i token dei colori in base alla palette del workbook quando applica
 * lo stile alle celle; le proprietà omesse restano undefined.
 * @example
 * const style = new GC.Spread.Pivot.PivotTableStyle('#e6f0ff', '#202020');
 */
export class PivotTableStyle {
  // The trial exposes these nine as plain data members (TASK 46 coverage probe); they are
  // installed as accessor pairs after the class so unassigned reads stay undefined and an
  // assignment creates an own enumerable data property. `declare` keeps them out of the
  // runtime class fields.
  declare backColor?: string;
  declare foreColor?: string;
  declare borderLeft?: LineBorder;
  declare borderTop?: LineBorder;
  declare borderRight?: LineBorder;
  declare borderBottom?: LineBorder;
  declare borderHorizontal?: LineBorder;
  declare borderVertical?: LineBorder;
  declare textDecoration?: number;
  // The font parts are stored separately and composed into the CSS shorthand,
  // exactly like the reference style object (`font` parses, parts compose).
  private parts: {
    style?: string;
    weight?: string;
    size?: string;
    family?: string;
  } = {};

  constructor(
    backColor?: string,
    foreColor?: string,
    font?: string,
    borderLeft?: LineBorder,
    borderTop?: LineBorder,
    borderRight?: LineBorder,
    borderBottom?: LineBorder,
    borderHorizontal?: LineBorder,
    borderVertical?: LineBorder,
    textDecoration?: number,
    fontStyle?: string,
    fontWeight?: string,
    fontSize?: string,
    fontFamily?: string,
  ) {
    if (backColor !== undefined) this.backColor = backColor;
    if (foreColor !== undefined) this.foreColor = foreColor;
    if (font !== undefined) this.font = font;
    if (borderLeft !== undefined) this.borderLeft = borderLeft;
    if (borderTop !== undefined) this.borderTop = borderTop;
    if (borderRight !== undefined) this.borderRight = borderRight;
    if (borderBottom !== undefined) this.borderBottom = borderBottom;
    if (borderHorizontal !== undefined)
      this.borderHorizontal = borderHorizontal;
    if (borderVertical !== undefined) this.borderVertical = borderVertical;
    if (textDecoration !== undefined) this.textDecoration = textDecoration;
    if (fontStyle !== undefined) this.fontStyle = fontStyle;
    if (fontWeight !== undefined) this.fontWeight = fontWeight;
    if (fontSize !== undefined) this.fontSize = fontSize;
    if (fontFamily !== undefined) this.fontFamily = fontFamily;
  }

  /** Proprietà CSS abbreviata del font composta dalle singole proprietà del font; assegnarla sostituisce tali componenti. */
  get font(): string | undefined {
    const { style, weight, size, family } = this.parts;
    if (
      style === undefined &&
      weight === undefined &&
      size === undefined &&
      family === undefined
    )
      return undefined;
    return [style, weight, size, family]
      .filter((part) => part !== undefined && part !== '')
      .join(' ');
  }
  set font(value: string | undefined) {
    this.parts = value === undefined ? {} : parseFont(value);
  }
  get fontStyle(): string | undefined {
    return this.parts.style;
  }
  set fontStyle(value: string | undefined) {
    this.parts.style = value;
  }
  get fontWeight(): string | undefined {
    return this.parts.weight;
  }
  set fontWeight(value: string | undefined) {
    this.parts.weight = value;
  }
  get fontSize(): string | undefined {
    return this.parts.size;
  }
  set fontSize(value: string | undefined) {
    this.parts.size = value;
  }
  get fontFamily(): string | undefined {
    return this.parts.family;
  }
  set fontFamily(value: string | undefined) {
    this.parts.family = value;
  }

  static _fromJSON(
    json: PivotStyleJSON | undefined,
  ): PivotTableStyle | undefined {
    if (!json) return undefined;
    const style = new PivotTableStyle();
    style.fromJSON(asRecord(json));
    return style;
  }
}
for (const methods of [styleJsonMethods, sheetStyleMethods]) {
  const descriptors = Object.getOwnPropertyDescriptors(methods);
  for (const descriptor of Object.values(descriptors))
    descriptor.enumerable = false;
  Object.defineProperties(PivotTableStyle.prototype, descriptors);
}
// Accessor pairs for the declared data members (same pattern as Style): reads of an
// unassigned member return undefined, assignment shadows the accessor with own data.
instanceProperties(
  PivotTableStyle,
  'backColor',
  'foreColor',
  'borderLeft',
  'borderTop',
  'borderRight',
  'borderBottom',
  'borderHorizontal',
  'borderVertical',
  'textDecoration',
);
