import { Text } from './cell-type-text.ts';

/**
 * Cella di testo con impostazioni per un separatore diagonale.
 * @remarks Parziale: direzione e bordo vengono memorizzati ma non disegnati né inclusi nel JSON ereditato.
 */
export class Diagonal extends Text {
  override typeName = '20';
  /** Memorizza un codice DivergeDirection; il default è topLeftToBottomRight. */
  divergeDirection(value?: number): unknown {
    if (value === undefined) return this.divergeDirectionValue ?? 0;
    this.divergeDirectionValue = value;
    return this;
  }
  divergeDirectionValue?: number;
  lineBorder(value?: unknown): unknown {
    if (value === undefined) return this.lineBorderValue;
    this.lineBorderValue = value;
    return this;
  }
  lineBorderValue?: unknown;
}
