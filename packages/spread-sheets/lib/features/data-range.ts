import { Range } from '../primitives.ts';
import type {
  IDataProvider,
  IDataRangeOptions,
  DataRangeRecord,
} from './data-range-types.ts';
import { refreshDataRangeShadow } from './data-range-shadow.ts';

/**
 * Rettangolo alimentato da un provider di valori anziché da normali celle memorizzate.
 * Aggiungilo tramite `sheet.dataRanges`; il rettangolo usa coordinate assolute
 * del foglio a partire da 0, mentre getValue riceve indici relativi alla cella in alto a sinistra.
 * @remarks Parziale: il provider può fornire valori, ma le scritture dirette sul foglio
 * nel rettangolo vengono bloccate invece di essere inoltrate a provider.setValue.
 * Le callback del provider per stili, celle unite, modifiche strutturali e undo non sono collegate.
 */
export class DataRange {
  /** Trial exposes the provider and the normalized options as own properties. */
  dataProvider: IDataProvider;
  options: IDataRangeOptions;

  constructor(
    name: string,
    dataProvider: IDataProvider,
    range:
      Range | { row: number; col: number; rowCount: number; colCount: number },
    options: Partial<IDataRangeOptions> = {},
  ) {
    this._displayName = String(name);
    this.dataProvider = dataProvider;
    this.options = {
      sticky: {
        top: Number(options.sticky?.top ?? 0) || 0,
        ...(options.sticky ?? {}),
      },
    };
    const box = range;
    this._box = {
      row: Number(box.row ?? 0),
      col: Number(box.col ?? 0),
      rowCount: Number(box.rowCount ?? 0),
      colCount: Number(box.colCount ?? 0),
    };
    this.dataProvider.host = this;
  }

  private _displayName: string;
  private _box: {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  };
  /** Provider values read so far, keyed by `row:col` absolute coordinates. */
  private _shadow = new Map<string, unknown>();

  /** Legge o modifica il nome visualizzato; il manager continua a usare la chiave di registrazione originale. */
  name(): string;
  name(name: string): string;
  name(name?: string): string {
    if (name !== undefined) this._displayName = String(name);
    return this._displayName;
  }

  /** Legge una copia del rettangolo coperto oppure assegna un nuovo rettangolo e aggiorna i valori del provider. */
  range(): Range;
  range(
    range:
      Range | { row: number; col: number; rowCount: number; colCount: number },
  ): void;
  range(
    range?:
      Range | { row: number; col: number; rowCount: number; colCount: number },
  ): Range | void {
    if (range === undefined)
      return new Range(
        this._box.row,
        this._box.col,
        this._box.rowCount,
        this._box.colCount,
      );
    const box = range;
    this._box = {
      row: Number(box.row ?? 0),
      col: Number(box.col ?? 0),
      rowCount: Number(box.rowCount ?? 0),
      colCount: Number(box.colCount ?? 0),
    };
    this.refresh();
    return undefined;
  }

  /** Aggiorna la cache dei valori del provider in tutto il rettangolo; usa intervalli di dimensioni contenute. */
  repaint(): void {
    this.refresh();
    return undefined;
  }

  /** Absolute coordinates covered by the range. */
  _covers(row: number, col: number): boolean {
    return (
      row >= this._box.row &&
      row < this._box.row + this._box.rowCount &&
      col >= this._box.col &&
      col < this._box.col + this._box.colCount
    );
  }

  /** Provider shadow value for a cell inside the range (lazy, per cell). */
  _valueAt(row: number, col: number): { found: boolean; value?: unknown } {
    if (!this._covers(row, col)) return { found: false };
    const key = `${row}:${col}`;
    if (this._shadow.has(key))
      return { found: true, value: this._shadow.get(key) };
    const getValue = this.dataProvider?.getValue;
    if (typeof getValue !== 'function') return { found: false };
    // After an invalidation the trial re-asks the provider on the next read
    // (f40dr1b recorded two extra `g1/1` calls after the blocked write).
    const value = getValue(row - this._box.row, col - this._box.col);
    if (value === undefined) return { found: false };
    this._shadow.set(key, value);
    return { found: true, value };
  }

  /** Re-reads every provider cell of the range into the shadow layer. */
  private refresh(): void {
    refreshDataRangeShadow(this);
  }

  _dropShadow(row: number, col: number): void {
    this._shadow.delete(`${row}:${col}`);
  }

  _toRecord(): DataRangeRecord {
    const toJSON = this.dataProvider?.toJSON;
    return {
      name: this._displayName,
      range: { ...this._box },
      ...(typeof toJSON === 'function'
        ? { dataProvider: this.dataProvider.toJSON!() }
        : {}),
      options: this.options,
    };
  }
}
