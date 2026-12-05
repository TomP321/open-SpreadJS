import { asRecord } from '../object-access.ts';
import type { PivotStyleJSON } from './theme-model.ts';
import type { PivotTableStyle } from './theme-style.ts';

export const styleJsonMethods = {
  /** Public serialisation, in the reference order (font parts then shorthand). */
  toJSON(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    // Literal property names keep the serialisation field list typed.
    for (const key of [
      'backColor',
      'foreColor',
      'borderLeft',
      'borderTop',
      'borderRight',
      'borderBottom',
      'borderHorizontal',
      'borderVertical',
      'textDecoration',
      'fontStyle',
      'fontWeight',
      'fontSize',
      'fontFamily',
    ] as const) {
      const value = asRecord(this)[key];
      if (value !== undefined) out[key] = value;
    }
    if (this.font !== undefined) out.font = this.font;
    return out;
  },

  fromJSON(data: Record<string, unknown> | undefined): void {
    if (!data || typeof data !== 'object') return;
    for (const [key, value] of Object.entries(data)) {
      switch (key) {
        case 'font':
        case 'fontStyle':
        case 'fontWeight':
        case 'fontSize':
        case 'fontFamily':
          // Legacy JSON feeds raw values through the font property setters without validation.
          this[key] = value as string;
          break;
        case 'backColor':
        case 'foreColor':
        case 'textDecoration':
          asRecord(this)[key] = value;
          break;
        default:
          if (key.startsWith('border')) asRecord(this)[key] = value;
      }
    }
  },

  /** Plain object copy (theme slot serialisation order). */
  _toJSON(): PivotStyleJSON {
    const out: Record<string, unknown> = {};
    // Literal property names keep the serialisation field list typed.
    for (const key of [
      'backColor',
      'foreColor',
      'borderHorizontal',
      'borderVertical',
      'borderLeft',
      'borderTop',
      'borderRight',
      'borderBottom',
      'fontFamily',
      'fontSize',
      'fontStyle',
      'fontWeight',
      'textDecoration',
    ] as const) {
      const value = asRecord(this)[key];
      if (value !== undefined) out[key] = value;
    }
    if (this.font !== undefined) out.font = this.font;
    // The bag contains the existing style properties, whose JSON types are declared separately.
    return out as PivotStyleJSON;
  },
} satisfies ThisType<PivotTableStyle>;

// These signatures correspond to the methods installed on PivotTableStyle.prototype.
declare module './theme-style.ts' {
  interface PivotTableStyle {
    /** Public serialisation, in the reference order (font parts then shorthand). */
    toJSON(): Record<string, unknown>;
    fromJSON(data: Record<string, unknown> | undefined): void;
    /** Plain object copy (theme slot serialisation order). */
    _toJSON(): PivotStyleJSON;
  }
}
