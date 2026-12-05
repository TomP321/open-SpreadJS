import { Style } from '../primitives.ts';
import { asRecord } from '../object-access.ts';
import { resolveThemeColor } from './theme-color.ts';
import type { PivotTableStyle } from './theme-style.ts';

export const sheetStyleMethods = {
  /** Convert to a worksheet style; theme tokens resolve against the palette. */
  _toSheetStyle(scheme?: { getColor(name: string): string }): Style {
    // TASK 134 (`A.setStyle_plain`): the public `Worksheet.setStyle` now only takes real
    // `Style` instances (like the trial), so the pivot's style writer must produce one.
    const style = Object.assign(new Style(), {});
    const styleFields = asRecord(style);
    const color = (value: unknown): unknown =>
      typeof value === 'string' ? resolveThemeColor(value, scheme) : value;
    for (const key of ['backColor', 'foreColor'])
      if (asRecord(this)[key] !== undefined)
        styleFields[key] = color(asRecord(this)[key]);
    for (const key of [
      'fontFamily',
      'fontSize',
      'fontStyle',
      'fontWeight',
      'font',
    ])
      if (asRecord(this)[key] !== undefined)
        styleFields[key] = asRecord(this)[key];
    // Literal keys identify the declared border properties.
    for (const key of [
      'borderLeft',
      'borderTop',
      'borderRight',
      'borderBottom',
    ] as const) {
      // `borderHorizontal`/`borderVertical` describe the grid lines between
      // cells; the trial paints them once, so they expand to one side only.
      let border = this[key];
      if (border == null) {
        if (key === 'borderBottom') border = this.borderHorizontal;
        else if (key === 'borderRight') border = this.borderVertical;
      }
      if (border) styleFields[key] = { ...border, color: color(border.color) };
    }
    if (this.textDecoration !== undefined)
      style.textDecoration = this.textDecoration;
    // TASK 116: `setStyle(pivotArea, style)` accepts a worksheet Style, whose `formatter` is
    // the number format the trial applies to the matching pivot cells.
    const formatter = asRecord(this).formatter;
    if (typeof formatter === 'string' && formatter) style.formatter = formatter;
    return style;
  },
} satisfies ThisType<PivotTableStyle>;

declare module './theme-style.ts' {
  interface PivotTableStyle {
    /** Convert to a worksheet style; theme tokens resolve against the palette. */
    _toSheetStyle(scheme?: { getColor(name: string): string }): Style;
  }
}
