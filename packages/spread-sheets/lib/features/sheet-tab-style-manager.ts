import type { Workbook } from '../workbook.ts';
import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { SheetTabStyle, SheetTabStyles, SheetNameTabStyleMap } from './workbook-manager-types.ts';

/**
 * `GC.Spread.Sheets.SheetTabStyleManager` — the workbook's per-sheet tab styles.
 * `wb.sheetTabStyles` is one of these.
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
  add(state: number, style?: SheetTabStyle, sheetNames?: string[]): void {
    if (!style) return;
    const names = sheetNames?.length ? sheetNames : this._sheetNames();
    for (const name of names) this._bucket(String(name)).set(Number(state), clone(style) as SheetTabStyle);
  }
  all(sheetNames?: string[]): SheetNameTabStyleMap {
    let wanted: string[] | undefined;
    if (sheetNames !== undefined) {
      // A non-array argument fails inside the trial's own loop; the same failure
      // mode is reproduced instead of quietly accepting it.
      (sheetNames as string[]).forEach(() => undefined);
      wanted = sheetNames;
    }
    const result: SheetNameTabStyleMap = {};
    for (const [name, bucket] of this.styles) {
      if (wanted && !wanted.includes(name)) continue;
      const stored: SheetTabStyles = {};
      for (const [state, style] of bucket) stored[String(state)] = clone(style) as SheetTabStyle;
      if (Object.keys(stored).length) result[name] = stored;
    }
    return result;
  }
  remove(state: number, sheetNames?: string[]): void {
    const names = sheetNames?.length ? sheetNames : [...this.styles.keys()];
    for (const name of names) {
      const bucket = this.styles.get(String(name));
      if (!bucket) continue;
      bucket.delete(Number(state));
      if (!bucket.size) this.styles.delete(String(name));
    }
  }
  /** The trial clears the whole map, whatever sheet names are passed. */
  clear(): void {
    this.styles.clear();
  }
  /** @internal Workbook JSON (`sheetTabStylesMap`), `undefined` when empty. */
  _toJSON(): JsonRecord | undefined {
    const map = this.all();
    return Object.keys(map).length ? (map as JsonRecord) : undefined;
  }
  /** @internal Reads the stored map back from workbook JSON. */
  _fromJSON(json: unknown): void {
    this.styles.clear();
    for (const [name, states] of Object.entries(json as JsonRecord | undefined ?? {})) {
      const bucket = this._bucket(String(name));
      for (const [state, style] of Object.entries(states as JsonRecord))
        bucket.set(Number(state), style as SheetTabStyle);
    }
  }
}
