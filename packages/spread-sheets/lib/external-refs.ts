/**
 * External workbook references (`=[Book1.xlsx]Sheet1!A1:B2`).
 *
 * The trial remembers every workbook a formula points at, keeps the values it
 * was handed through `Workbook.updateExternalReference`, answers `#REF!` while
 * no values are loaded, and writes the pair (reference plus values) into the
 * workbook JSON under the key `externalReference`. This module owns that
 * record; every shape below is what the official 19.2.5 trial shows for the
 * same public calls (task 38 item 4, probe `.probe/report-item4*.json`).
 */

import type {
  ExternalReferenceEntry,
  ExternalReferenceItem,
  ExternalSheetValues,
} from './external-ref-types.ts';
import { updateExternalReference } from './external-ref-update.ts';
import { externalReferencesToJSON } from './external-ref-to-json.ts';
import { externalReferencesFromJSON } from './external-ref-from-json.ts';

export type {
  ExternalReferenceEntry,
  ExternalReferenceItem,
  ExternalSheetValues,
} from './external-ref-types.ts';
export {
  unquoteSheetName,
  splitExternalReference,
  looksExternal,
} from './external-ref-syntax.ts';

/** The references of one workbook, in first-seen order. */
export class ExternalReferenceStore {
  private readonly list: ExternalReferenceEntry[] = [];
  private readonly index = new Map<string, ExternalReferenceEntry>();

  /** Every recorded reference, oldest first. */
  entries(): readonly ExternalReferenceEntry[] {
    return this.list;
  }

  find(name: string): ExternalReferenceEntry | undefined {
    return this.index.get(name.toLowerCase());
  }

  /** Records the workbook itself, without any values. */
  register(name: string, path = ''): ExternalReferenceEntry {
    const existing = this.find(name);
    if (existing) {
      if (path && !existing.path) existing.path = path;
      return existing;
    }
    const entry: ExternalReferenceEntry = {
      name,
      path,
      sheetNames: [],
      values: new Map(),
      items: [],
    };
    this.list.push(entry);
    this.index.set(name.toLowerCase(), entry);
    return entry;
  }

  /** Records one read of an external range by a formula cell. */
  registerItem(
    name: string,
    path: string,
    sheetName: string,
    item: ExternalReferenceItem,
  ): ExternalReferenceEntry {
    const entry = this.register(name, path);
    if (sheetName && !entry.sheetNames.includes(sheetName))
      entry.sheetNames.push(sheetName);
    const known = entry.items.some(
      (other) =>
        other.target.row === item.target.row &&
        other.target.col === item.target.col &&
        other.target.sheetName === item.target.sheetName &&
        other.source.row === item.source.row &&
        other.source.col === item.source.col &&
        other.source.rowCount === item.source.rowCount &&
        other.source.colCount === item.source.colCount &&
        other.source.sheetName === item.source.sheetName,
    );
    if (!known) entry.items.push(item);
    return entry;
  }

  /** Loaded values of one external sheet, or `undefined` when never loaded. */
  sheetValues(
    name: string,
    sheetName: string,
  ): ExternalSheetValues | undefined {
    return this.find(name)?.values.get(sheetName);
  }

  /**
   * Applies an `updateExternalReference` payload. A sheet payload is either a
   * rectangular array of values or a sparse `{ row: { column: value } }` map;
   * without `merge` the sheet's values are replaced by the payload, with `merge`
   * the cells the payload does not mention are kept.
   *
   * The trial only updates a workbook it already knows about, and only when the
   * path it was given matches the path the reference was written with - an
   * update for an unknown name or a different path changes nothing.
   */
  update(
    name: string,
    payload: unknown,
    filePath: string | null | undefined,
    merge: boolean,
  ): boolean {
    return updateExternalReference(this, name, payload, filePath, merge);
  }

  /** Drops every recorded reference and value (workbook reset). */
  clear(): void {
    this.list.length = 0;
    this.index.clear();
  }

  /** The workbook JSON record, or nothing when no reference was recorded. */
  toJSON(): Record<string, unknown> | undefined {
    return externalReferencesToJSON(this.list);
  }

  /** Restores references and values from a workbook JSON record. */
  fromJSON(record: unknown): void {
    externalReferencesFromJSON(this, record);
  }
}
