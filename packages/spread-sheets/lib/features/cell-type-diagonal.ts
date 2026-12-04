import { Text } from './cell-type-text.ts';

export class Diagonal extends Text {
  override typeName = '20';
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
