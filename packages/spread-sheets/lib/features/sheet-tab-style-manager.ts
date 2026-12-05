import type { Workbook } from '../workbook.ts';
import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type {
  SheetTabStyle,
  SheetTabStyles,
  SheetNameTabStyleMap,
} from './workbook-manager-types.ts';

/**
 * Memorizza gli stili delle linguette del workbook per nome del foglio e valore numerico di SheetTabState.
 * @remarks Parziale: gli stili vengono conservati nel passaggio da e verso JSON, ma non sono applicati dal renderer delle linguette.
 * @example
 * workbook.sheetTabStyles.add(GC.Spread.Sheets.SheetTabState.normal, { backColor: 'gold' }, ['Sheet1']);
 */
export class SheetTabStyleManager {
  private readonly styles = new Map<string, Map<number, SheetTabStyle>>();
  constructor(private readonly workbook: Workbook) {}
  /** @internal Sheet names the manager can attach a style to. */
  private _sheetNames(): string[] {
    return (this.workbook?.sheets ?? []).map((sheet) => String(sheet.name()));
  }
  private _bucket(name: string): Map<number, SheetTabStyle> {
    let bucket = this.styles.get(name);
    if (!bucket) this.styles.set(name, (bucket = new Map()));
    return bucket;
  }
  /** Memorizza una copia dello stile per i nomi specificati o per tutti i fogli attuali se i nomi sono omessi o vuoti. */
  add(state: number, style?: SheetTabStyle, sheetNames?: string[]): void {
    if (!style) return;
    const names = sheetNames?.length ? sheetNames : this._sheetNames();
    for (const name of names)
      this._bucket(String(name)).set(Number(state), clone(style));
  }
  /** Restituisce una copia indipendente degli stili memorizzati, filtrata facoltativamente per nome dei fogli. */
  all(sheetNames?: string[]): SheetNameTabStyleMap {
    let wanted: string[] | undefined;
    if (sheetNames !== undefined) {
      // A non-array argument fails inside the trial's own loop; the same failure
      // mode is reproduced instead of quietly accepting it.
      sheetNames.forEach(() => undefined);
      wanted = sheetNames;
    }
    const result: SheetNameTabStyleMap = {};
    for (const [name, bucket] of this.styles) {
      if (wanted && !wanted.includes(name)) continue;
      const stored: SheetTabStyles = {};
      for (const [state, style] of bucket) stored[String(state)] = clone(style);
      if (Object.keys(stored).length) result[name] = stored;
    }
    return result;
  }
  /** Elimina uno stato per i nomi indicati o per tutti i nomi memorizzati se omessi o vuoti. */
  remove(state: number, sheetNames?: string[]): void {
    const names = sheetNames?.length ? sheetNames : [...this.styles.keys()];
    for (const name of names) {
      const bucket = this.styles.get(String(name));
      if (!bucket) continue;
      bucket.delete(Number(state));
      if (!bucket.size) this.styles.delete(String(name));
    }
  }
  /** Svuota l’intera mappa degli stili; non è prevista la cancellazione per singolo foglio. */
  clear(): void {
    this.styles.clear();
  }
  /** @internal Workbook JSON (`sheetTabStylesMap`), `undefined` when empty. */
  _toJSON(): JsonRecord | undefined {
    const map = this.all();
    return Object.keys(map).length ? map : undefined;
  }
  /** @internal Reads the stored map back from workbook JSON. */
  _fromJSON(json: unknown): void {
    this.styles.clear();
    // The outer JSON map and nested state maps are read raw, preserving legacy payloads.
    for (const [name, states] of Object.entries<unknown>(
      (json ?? {}) as JsonRecord,
    )) {
      const bucket = this._bucket(String(name));
      // Imported style records are stored verbatim, including legacy optional fields.
      for (const [state, style] of Object.entries<unknown>(
        states as JsonRecord,
      ))
        bucket.set(Number(state), style as SheetTabStyle);
    }
  }
}
