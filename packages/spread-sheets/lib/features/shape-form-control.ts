import { type ShapeControl } from './shape-geometry.ts';
import { type JsonRecord } from '../serialization.ts';
import { Shape } from './shape-handle.ts';

/**
 * Forma che contiene il modello di un controllo di form (pulsante, checkbox, lista, ecc.).
 * Creala con sheet.shapes.addFormControl, poi leggi o aggiorna il valore memorizzato.
 * @remarks Parziale: il core disegna il controllo, ma non fornisce interazione nativa con l'input
 * né binding automatico del valore a una cella del foglio.
 */
export class FormControlShape extends Shape {
  /** Inverte il flag disabled del modello; il default è true e le scritture vengono ignorate in assenza di un controllo. */
  enabled(value?: boolean): boolean | this {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return !(control?.disabled ?? false);
    if (control) this.control({ ...control, disabled: !value });
    return this;
  }
  // A no-argument fluent getter returns the control value rather than the receiver.
  formControlType(): string {
    return String((this.control() as ShapeControl | null)?.objectType ?? '');
  }
  /** Legge o sostituisce il record delle opzioni; il default è un oggetto vuoto. */
  options(value?: JsonRecord): JsonRecord | this {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return control?.options ?? {};
    this.control({ ...(control ?? { objectType: 'Button' }), options: value });
    return this;
  }
  /** Legge o imposta il valore del modello del controllo, non quello di una cella. Con undefined funziona da getter. */
  value(value?: unknown): unknown {
    // A no-argument fluent getter returns the control value rather than the receiver.
    const control = this.control() as ShapeControl | null;
    if (value === undefined) return control?.value;
    this.control({ ...(control ?? { objectType: 'Button' }), value });
    return this;
  }
}
