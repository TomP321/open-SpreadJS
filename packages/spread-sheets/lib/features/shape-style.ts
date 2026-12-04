import { instanceProperties } from '../not-implemented.ts';
import { type JsonRecord } from '../serialization.ts';

export interface ShapeFill { visible: boolean; color: string; transparency: number }

export interface ShapeLine { visible: boolean; color: string; width: number; dash: number }

export interface ShapeHyperlink { url: string; tooltip?: string; target?: string }

/**
 * A style record for drawing shapes with fill, line and text metadata.
 * Pass it to shape.style(...) to merge the specified fill and line properties.
 * @remarks Partial: the core paints basic fill and line settings; textEffect and textFrame
 * are not painted or included in the shape model JSON; shape.style() reads back only fill and line.
 * @example
 * const style = new GC.Spread.Sheets.Shapes.ShapeStyle({ fill: { color: '#008080' } });
 * shape.style(style);
 */
export class ShapeStyle {
  fill: Partial<ShapeFill>;
  line: Partial<ShapeLine>;
  /** Text decoration metadata, not interpreted by the core painter. */
  textEffect: JsonRecord;
  /** Text layout metadata, not interpreted by the core painter. */
  textFrame: JsonRecord;
  constructor(style?: { fill?: Partial<ShapeFill>; line?: Partial<ShapeLine>; textEffect?: JsonRecord; textFrame?: JsonRecord }) {
    // Own fields, never constructor parameter properties: the GC surface installs fallback
    // accessors for every documented property, which would shadow them at construction time.
    this.fill = style?.fill ?? {};
    this.line = style?.line ?? {};
    this.textEffect = style?.textEffect ?? {};
    this.textFrame = style?.textFrame ?? {};
  }
  toJSON(): JsonRecord { return { fill: this.fill, line: this.line, textEffect: this.textEffect, textFrame: this.textFrame }; }
}


// TASK 101: real prototype descriptors for the declared data properties (the
// instance fields created in the constructor shadow them; no fallback stubs).
instanceProperties(ShapeStyle, 'fill', 'line', 'textEffect', 'textFrame');
