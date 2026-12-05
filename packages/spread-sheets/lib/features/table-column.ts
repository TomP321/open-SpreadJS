import type { Style } from '../primitives.ts';
import {
  deserializeValue,
  serializeValue,
  type JsonRecord,
} from '../serialization.ts';

/**
 * Descrive una colonna della tabella: ID numerico stabile, nome visualizzato, campo sorgente,
 * formato e stili specifici per ruolo. Passa le associazioni a `table.bind` o
 * `table.bindColumns`; l'ID è distinto dall'indice relativo della colonna, che parte da 0.
 */
export class TableColumn {
  _id: number;
  fields: JsonRecord = {};
  constructor(
    id: number,
    dataField?: string,
    name?: string,
    formatter?: string,
    cellType?: unknown,
    value?: (...args: unknown[]) => unknown,
    headerStyle?: string | Style,
    dataStyle?: string | Style,
    footerStyle?: string | Style,
  ) {
    this._id = id;
    if (dataField !== undefined) this.fields.dataField = dataField;
    if (name !== undefined) this.fields.name = name;
    if (formatter !== undefined) this.fields.formatter = formatter;
    if (cellType !== undefined) this.fields.cellType = cellType;
    if (value !== undefined) this.fields.value = value;
    if (headerStyle !== undefined) this.fields.headerStyle = headerStyle;
    if (dataStyle !== undefined) this.fields.dataStyle = dataStyle;
    if (footerStyle !== undefined) this.fields.footerStyle = footerStyle;
  }
  prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.fields[key];
    this.fields[key] = value;
    return this;
  }
  id(value?: number): unknown {
    if (value === undefined) return this._id;
    this._id = value;
    return this;
  }
  /** Percorso della proprietà del record associato, indipendente dal nome visualizzato nell'intestazione. */
  dataField(value?: string): unknown {
    return this.prop('dataField', value);
  }
  name(value?: string): unknown {
    return this.prop('name', value);
  }
  formatter(value?: string): unknown {
    return this.prop('formatter', value);
  }
  /** @remarks Parziale: memorizza i metadati del tipo di cella della colonna per la serializzazione; nessun percorso di rendering specifico li applica. */
  cellType(value?: unknown): unknown {
    return this.prop('cellType', value);
  }
  /** @remarks Parziale: memorizza la callback come metadato; il binding della tabella non la invoca e le funzioni vengono omesse dal JSON. */
  value(value?: (...args: unknown[]) => unknown): unknown {
    return this.prop('value', value);
  }
  headerStyle(value?: string | Style): unknown {
    return this.prop('headerStyle', value);
  }
  dataStyle(value?: string | Style): unknown {
    return this.prop('dataStyle', value);
  }
  footerStyle(value?: string | Style): unknown {
    return this.prop('footerStyle', value);
  }
  toJSON(): JsonRecord {
    const result: JsonRecord = { id: this._id };
    for (const key of [
      'name',
      'dataField',
      'value',
      'cellType',
      'headerStyle',
      'dataStyle',
      'footerStyle',
      'dataAreaFormula',
      'footerFormula',
    ]) {
      const value = this.fields[key];
      if (value === undefined) continue;
      if (typeof value === 'function') continue;
      const jsonKey = key === 'value' ? 'footerValue' : key;
      if (
        key === 'cellType' &&
        value &&
        typeof value === 'object' &&
        'toJSON' in value
      )
        // Cell types are extensible; preserve the virtual call (including errors for invalid raw values).
        result[jsonKey] = (value as { toJSON(): unknown }).toJSON();
      else result[jsonKey] = serializeValue(value);
    }
    // TASK 132 (trial `t132-d7`): the trial serializes a column `formatter` inside
    // `dataStyle` — merged so a hand-set dataStyle keeps its other properties.
    const formatter = this.fields.formatter;
    if (typeof formatter === 'string') {
      const base = result.dataStyle ?? {};
      // The raw style is spread verbatim, including legacy non-object values.
      result.dataStyle = { ...(base as JsonRecord), formatter };
    }
    return result;
  }
  fromJSON(data: object): void {
    // Deserialized column records keep dynamic extension fields.
    const json = deserializeValue(data) as JsonRecord;
    if (json.id !== undefined) this._id = Number(json.id);
    for (const key of [
      'name',
      'dataField',
      'formatter',
      'cellType',
      'headerStyle',
      'dataStyle',
      'footerStyle',
      'dataAreaFormula',
      'footerFormula',
    ])
      if (json[key] !== undefined) this.fields[key] = json[key];
    // Preserve raw property access without normalizing non-object legacy styles.
    const dataStyle = json.dataStyle as JsonRecord | undefined;
    if (
      dataStyle &&
      typeof dataStyle.formatter === 'string' &&
      this.fields.formatter === undefined
    )
      this.fields.formatter = dataStyle.formatter;
    if (json.footerValue !== undefined) this.fields.value = json.footerValue;
    if (json.value !== undefined && this.fields.value === undefined)
      this.fields.value = json.value;
  }
}
