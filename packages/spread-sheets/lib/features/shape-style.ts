import { instanceProperties } from '../not-implemented.ts';
import { type JsonRecord } from '../serialization.ts';

export interface ShapeFill {
  visible: boolean;
  color: string;
  transparency: number;
}

export interface ShapeLine {
  visible: boolean;
  color: string;
  width: number;
  dash: number;
}

export interface ShapeHyperlink {
  url: string;
  tooltip?: string;
  target?: string;
}

/**
 * Record di stile per le forme grafiche con metadati di riempimento, linea e testo.
 * Passalo a shape.style(...) per unire le proprietà di riempimento e linea specificate.
 * @remarks Parziale: il core disegna le impostazioni di base di riempimento e linea; textEffect e textFrame
 * non vengono disegnati né inclusi nel JSON del modello della forma; shape.style() restituisce solo riempimento e linea.
 * @example
 * const style = new GC.Spread.Sheets.Shapes.ShapeStyle({ fill: { color: '#008080' } });
 * shape.style(style);
 */
export class ShapeStyle {
  fill: Partial<ShapeFill>;
  line: Partial<ShapeLine>;
  /** Metadati di decorazione del testo, non interpretati dal renderer del core. */
  textEffect: JsonRecord;
  /** Metadati di layout del testo, non interpretati dal renderer del core. */
  textFrame: JsonRecord;
  constructor(style?: {
    fill?: Partial<ShapeFill>;
    line?: Partial<ShapeLine>;
    textEffect?: JsonRecord;
    textFrame?: JsonRecord;
  }) {
    // Own fields, never constructor parameter properties: the GC surface installs fallback
    // accessors for every documented property, which would shadow them at construction time.
    this.fill = style?.fill ?? {};
    this.line = style?.line ?? {};
    this.textEffect = style?.textEffect ?? {};
    this.textFrame = style?.textFrame ?? {};
  }
  toJSON(): JsonRecord {
    return {
      fill: this.fill,
      line: this.line,
      textEffect: this.textEffect,
      textFrame: this.textFrame,
    };
  }
}

// TASK 101: real prototype descriptors for the declared data properties (the
// instance fields created in the constructor shadow them; no fallback stubs).
instanceProperties(ShapeStyle, 'fill', 'line', 'textEffect', 'textFrame');
