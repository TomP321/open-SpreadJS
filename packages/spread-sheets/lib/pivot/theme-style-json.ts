import { asRecord } from '../object-access.ts';
import type { PivotStyleJSON } from './theme-model.ts';
import type { PivotTableStyle } from './theme-style.ts';

export const styleJsonMethods = {
  /** Public serialisation, in the reference order (font parts then shorthand). */
  toJSON(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const key of ['backColor', 'foreColor', 'borderLeft', 'borderTop', 'borderRight', 'borderBottom',
      'borderHorizontal', 'borderVertical', 'textDecoration', 'fontStyle', 'fontWeight', 'fontSize', 'fontFamily'] as const) {
      const value = (asRecord(this))[key];
      if (value !== undefined) out[key] = value;
    }
    if (this.font !== undefined) out.font = this.font;
    return out;
  },

  fromJSON(data: Record<string, unknown> | undefined): void {
    if (!data || typeof data !== 'object') return;
    for (const [key, value] of Object.entries(data)) {
      if (key === 'font') this.font = value as string;
      else if (key === 'fontStyle') this.fontStyle = value as string;
      else if (key === 'fontWeight') this.fontWeight = value as string;
      else if (key === 'fontSize') this.fontSize = value as string;
      else if (key === 'fontFamily') this.fontFamily = value as string;
      else if (key === 'backColor' || key === 'foreColor' || key === 'textDecoration')
        (asRecord(this))[key] = value;
      else if (key.startsWith('border')) (asRecord(this))[key] = value;
    }
  },

  /** Plain object copy (theme slot serialisation order). */
  _toJSON(): PivotStyleJSON {
    const out: Record<string, unknown> = {};
    for (const key of ['backColor', 'foreColor', 'borderHorizontal', 'borderVertical', 'borderLeft', 'borderTop', 'borderRight', 'borderBottom', 'fontFamily', 'fontSize', 'fontStyle', 'fontWeight', 'textDecoration'] as const) {
      const value = (asRecord(this))[key];
      if (value !== undefined) out[key] = value;
    }
    if (this.font !== undefined) out.font = this.font;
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
