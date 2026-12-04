import { Text } from './cell-type-text.ts';

/**
 * Text cell carrying settings for a diagonal divider.
 * @remarks Partial: direction and border are stored but not painted or included in inherited JSON.
 */
export class Diagonal extends Text {
  override typeName = '20';
  /** Stores a DivergeDirection code; defaults to topLeftToBottomRight. */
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
