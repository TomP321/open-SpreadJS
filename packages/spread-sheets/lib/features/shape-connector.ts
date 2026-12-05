import { type JsonRecord } from '../serialization.ts';
import { ShapeStyle } from './shape-style.ts';
import { ModelShape } from './shape-model.ts';

/**
 * Linea tra due punti in pixel del foglio; creala con sheet.shapes.addConnector.
 * @remarks Parziale: i record di aggancio degli estremi vengono memorizzati, ma il core non ricalcola il percorso del
 * connettore quando un'altra forma si sposta, né serializza quei record o il tipo di connettore.
 */
export class ConnectorShape extends ModelShape {
  override preset(): string {
    const kind = Number(this.extra.connectorType ?? 0);
    switch (kind) {
      case 1:
        return 'Elbow';
      case 2:
        return 'Curved';
      default:
        return 'line';
    }
  }
  type(): number {
    return Number(this.extra.connectorType ?? 0);
  }
  /** Memorizza gli aggiustamenti numerici della forma predefinita; non sono ancora usati dal renderer del core. */
  adjustments(arrayValue?: number[]): number[] | this {
    return super.adjustments(arrayValue);
  }
  override getFormula(path: string): string | undefined {
    return super.getFormula(path);
  }
  override setFormula(path: string, formula: string): void {
    super.setFormula(path, formula);
  }
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this {
    return super.style(value);
  }
  /** Sets the connector geometry (straight / elbow / curve). */
  setConnectorType(value: number): this {
    this.extra.connectorType = Number(value) || 0;
    return this;
  }
  /** Legge o imposta il record di aggancio iniziale; il setter restituisce il record, non il connettore. */
  startConnector(value?: JsonRecord): JsonRecord {
    // The extra model bag stores the connector record unchanged.
    if (value === undefined)
      return (this.extra.startConnector as JsonRecord) ?? {};
    this.extra.startConnector = value;
    return value;
  }
  /** Legge o imposta il record di aggancio finale; il setter restituisce il record, non il connettore. */
  endConnector(value?: JsonRecord): JsonRecord {
    // The extra model bag stores the connector record unchanged.
    if (value === undefined)
      return (this.extra.endConnector as JsonRecord) ?? {};
    this.extra.endConnector = value;
    return value;
  }
}
