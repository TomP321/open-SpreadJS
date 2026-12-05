import type { JsonRecord } from '../../serialization.ts';
import type { SlicerBorderStyle } from './types.ts';

// Literal slot names are shared with the style accessors.
export const SLICER_BORDER_KEYS = ['borderLeft', 'borderTop', 'borderRight', 'borderBottom'] as const;

/**
 * Mutable border descriptor for slicer regions, with width in pixels, a style name and a color string.
 * @remarks Canvas rendering uses fixed strokes and selected color fields (left border, header bottom).
 */
export class SlicerBorder {
  private props: JsonRecord;
  constructor(borderWidth: number, borderStyle: SlicerBorderStyle | string, borderColor: string) {
    this.props = { borderWidth, borderStyle, borderColor };
  }
  private prop<T>(key: string, value?: T): T | this {
    // The raw property bag is shared by typed fluent accessors; preserve the stored value.
    if (value === undefined) return this.props[key] as T;
    this.props[key] = value;
    return this;
  }
  borderWidth(value?: number): number | this { return this.prop('borderWidth', value); }
  borderStyle(value?: SlicerBorderStyle | string): SlicerBorderStyle | string | this { return this.prop('borderStyle', value); }
  borderColor(value?: string): string | this { return this.prop('borderColor', value); }
  toJSON(): JsonRecord { return { ...this.props }; }
  fromJSON(json: JsonRecord): void { this.props = { borderWidth: 0, borderStyle: '', borderColor: '', ...json }; }
  clone(): SlicerBorder { const border = new SlicerBorder(0, '', ''); border.fromJSON(this.props); return border; }
}
