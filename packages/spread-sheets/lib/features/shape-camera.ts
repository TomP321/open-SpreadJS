import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * Oggetto grafico collegato a un intervallo di celle. Crealo con sheet.shapes.addCameraShape.
 * @remarks Parziale: l'anteprima in tempo reale campiona il canvas attualmente disegnato, non esegue un rendering indipendente
 * delle celle fuori dal viewport o di un altro foglio.
 */
export class CameraShape extends ModelShape {
  /** Stringa di riferimento a celle, ad esempio "=Sheet1!$A$1:$B$2"; restituisce null se non impostata. */
  range(value?: string): string | null | this {
    return this.cellRange(value);
  }
  /** Memorizza il nome di un comando o una callback. @remarks Parziale: non viene invocato dal core né incluso nel JSON della forma. */
  doubleClickCommand(
    value?: string | ((...args: unknown[]) => unknown),
  ): string | ((...args: unknown[]) => unknown) | this {
    // The command bag stores the public string or callback without normalization.
    if (value === undefined)
      return (
        (this._shape2().doubleClickCommand as
          string | ((...args: unknown[]) => unknown)) ?? ''
      );
    this._shape2().doubleClickCommand = value;
    return this;
  }
  override rotate(value?: number | string): number | void {
    return super.rotate(value);
  }
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this {
    return super.style(value);
  }
  /** Extra keys that are not part of the shared shape defaults live beside them. */
  private _shape2(): JsonRecord {
    return this.extra;
  }
}
