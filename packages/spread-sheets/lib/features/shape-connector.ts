import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * A line drawing between two sheet-pixel points; create with sheet.shapes.addConnector.
 * @remarks Partial: endpoint attachment records are stored, but the core does not reroute the
 * connector when another shape moves or serialize those records and connector type.
 */
export class ConnectorShape extends ModelShape {
  override preset(): string {
    const kind = Number(this.extra.connectorType ?? 0);
    switch (kind) {
      case 1: return 'Elbow';
      case 2: return 'Curved';
      default: return 'line';
    }
  }
  type(): number { return Number(this.extra.connectorType ?? 0); }
  /** Store numeric preset adjustments; not yet used by the core painter. */
  adjustments(arrayValue?: number[]): number[] | this { return super.adjustments(arrayValue); }
  override getFormula(path: string): string | undefined { return super.getFormula(path); }
  override setFormula(path: string, formula: string): void { super.setFormula(path, formula); }
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this { return super.style(value); }
  /** Sets the connector geometry (straight / elbow / curve). */
  setConnectorType(value: number): this { this.extra.connectorType = Number(value) || 0; return this; }
  /** Read or set the start attachment record; setting returns that record, not the connector. */
  startConnector(value?: JsonRecord): JsonRecord {
    // The extra model bag stores the connector record unchanged.
    if (value === undefined) return (this.extra.startConnector as JsonRecord) ?? {};
    this.extra.startConnector = value;
    return value;
  }
  /** Read or set the end attachment record; setting returns that record, not the connector. */
  endConnector(value?: JsonRecord): JsonRecord {
    // The extra model bag stores the connector record unchanged.
    if (value === undefined) return (this.extra.endConnector as JsonRecord) ?? {};
    this.extra.endConnector = value;
    return value;
  }
}
