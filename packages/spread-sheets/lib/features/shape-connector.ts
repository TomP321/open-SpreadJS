import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/** Connector between two points or two shapes. */
export class ConnectorShape extends ModelShape {
  override preset(): string {
    const kind = Number(this.extra.connectorType ?? 0);
    return kind === 1 ? 'Elbow' : kind === 2 ? 'Curved' : 'line';
  }
  type(): number { return Number(this.extra.connectorType ?? 0); }
  adjustments(arrayValue?: number[]): number[] | this { return super.adjustments(arrayValue) as number[] | this; }
  override getFormula(path: string): string | undefined { return super.getFormula(path); }
  override setFormula(path: string, formula: string): void { super.setFormula(path, formula); }
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this { return super.style(value) as ShapeStyle | this; }
  /** Sets the connector geometry (straight / elbow / curve). */
  setConnectorType(value: number): this { this.extra.connectorType = Number(value) || 0; return this; }
  startConnector(value?: JsonRecord): JsonRecord {
    if (value === undefined) return (this.extra.startConnector as JsonRecord) ?? {};
    this.extra.startConnector = value;
    return value;
  }
  endConnector(value?: JsonRecord): JsonRecord {
    if (value === undefined) return (this.extra.endConnector as JsonRecord) ?? {};
    this.extra.endConnector = value;
    return value;
  }
}
