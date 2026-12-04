import { instanceProperties } from '../not-implemented.ts';
import { type JsonRecord } from '../serialization.ts';

export interface ShapeFill { visible: boolean; color: string; transparency: number }

export interface ShapeLine { visible: boolean; color: string; width: number; dash: number }

export interface ShapeHyperlink { url: string; tooltip?: string; target?: string }

/** Shape style bag (`shape.style()`): fill and line objects shared with the shape model. */
export class ShapeStyle {
  fill: Partial<ShapeFill>;
  line: Partial<ShapeLine>;
  textEffect: JsonRecord;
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
