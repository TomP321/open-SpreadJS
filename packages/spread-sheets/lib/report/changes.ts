import type {
  Field,
  Rule,
  Change,
  Cell,
  Sheet,
  ResolveRecord,
  TableRows,
  Pending,
  Claim,
} from './change-types.ts';
import { changeState } from './change-state.ts';
import { primaryValues, recordCells } from './change-values.ts';
import { removeRecord, deleteClaims } from './change-remove.ts';
import { collectChanges } from './change-collect.ts';
import { shiftChanges } from './change-shift.ts';
export type {
  Field,
  Rule,
  FieldInfo,
  RecordInfo,
  Change,
  Cell,
  RecordRef,
  ResolveRecord,
  TableRows,
} from './change-types.ts';

/**
 * The data-entry change set of a report sheet (TASK 48, trial probes e1..e12/ed1..ed9):
 * - A blank row inserted by `addRecordAt` is a pending record. Ungrouped and unedited it is not
 *   a change at all; inside a group block it already resolves the block's primary values, which
 *   makes it dirty with its own empty cells reported as `new`.
 * - Editing a filled cell records `updated` with the previous value as `oldValue`; restoring the
 *   original value clears the change. Editing a pending blank cell turns it to `updated` too.
 * - A record collects the rule fields resolved on its report row (see `RecordRef`); a record is
 *   reported only when it carries a changed cell, the rule has `includeUnmodified`, or the row is
 *   a pending insert that resolves all the rule's primary values.
 * - Records with equal primary values bind the same data record: the first report row (topmost)
 *   wins and later duplicates are dropped (trial e8).
 * - A delete click on a blank pending row discards the pending record and its edits (trial ed1).
 * - Otherwise the click records the rule's primary values (resolved own-cell or covering header,
 *   only when every primary resolves non-empty) and claims the first table row matching them.
 * - Cancel rules (trial e11/ed5/ed6): a delete claim whose primary values match another live
 *   record (an edited row or a pending insert that resolves the primaries) is discarded - the
 *   other record keeps its own claim on that data record. Cancel rule (trial e3/ed9): with a
 *   claim recorded, an edited pending insert that resolves no primary value cancels out with it.
 */
export class ReportChanges {
  private originals = new Map<string, unknown>();
  private pendings: Pending[] = [];
  private deletes: Claim[] = [];
  constructor(
    private sheet: Sheet,
    private rules: () => object[] | undefined,
    private resolve?: ResolveRecord,
  ) {}
  update(row: number, col: number, value: unknown): void {
    const key = `${row},${col}`;
    if (!this.originals.has(key))
      this.originals.set(key, this.sheet.getValue(row, col));
    this.sheet.setValue(row, col, value);
    if (Object.is(this.originals.get(key), value)) this.originals.delete(key);
  }
  reset(row: number, col: number): void {
    const key = `${row},${col}`;
    if (this.originals.has(key))
      this.sheet.setValue(row, col, this.originals.get(key));
    this.originals.delete(key);
  }
  clear(): void {
    this.originals.clear();
    this.pendings = [];
    this.deletes = [];
  }
  /** Internal: inspectable copy of the pending bookkeeping (report command undo). */
  _snapshot(): {
    originals: [string, unknown][];
    pendings: Pending[];
    deletes: Claim[];
  } {
    return {
      originals: [...this.originals],
      pendings: this.pendings.map((item) => ({ ...item })),
      deletes: this.deletes.map((item) => ({ ...item })),
    };
  }
  /** Internal: restore a `_snapshot()` copy (report command undo). */
  _restore(snapshot: {
    originals: [string, unknown][];
    pendings: Pending[];
    deletes: Claim[];
  }): void {
    this.originals = new Map(snapshot.originals);
    this.pendings = snapshot.pendings.map((item) => ({ ...item }));
    this.deletes = snapshot.deletes.map((item) => ({ ...item }));
  }
  isInserted(row: number): boolean {
    return this.pendings.some((item) => item.row === row && !item.dropped);
  }
  isEdited(row: number, col: number): boolean {
    return this.originals.has(`${row},${col}`);
  }
  insert(row: number, col: number): void {
    this.shift(row, 1);
    this.pendings.push({ row, col, dropped: false });
  }
  remove(row: number, col: number, tableRows: TableRows): void {
    removeRecord.call(changeState(this), row, col, tableRows);
  }
  /**
   * The rule's primary values a report row resolves (own cell first, else the covering group
   * block); an empty map when the row cannot resolve every primary non-empty (then the row has
   * no claim on any data record).
   */
  private primaryValues(row: number, rule: Rule): Map<string, unknown> {
    return primaryValues.call(changeState(this), row, rule);
  }
  private editedRows(): number[] {
    return [
      ...new Set(
        [...this.originals.keys()].map((key) => Number(key.split(',')[0])),
      ),
    ].sort((a, b) => a - b);
  }
  private rowEdited(row: number): boolean {
    return [...this.originals.keys()].some(
      (key) => Number(key.split(',')[0]) === row,
    );
  }
  private dropEditedCells(row: number): void {
    for (const key of [...this.originals.keys()])
      if (Number(key.split(',')[0]) === row) this.originals.delete(key);
  }
  private recordCells(row: number, fields: Field[]): Map<string, Cell> {
    return recordCells.call(changeState(this), row, fields);
  }
  private shift(row: number, delta: 1 | -1): void {
    shiftChanges.call(changeState(this), row, delta);
  }
  /**
   * Table row indexes the recorded deletes remove, resolved against the live table rows in
   * submission order: the first remaining row matching each claim's recorded primary values
   * (trial), falling back to the record index captured when the click happened.
   */
  deleteClaims(tableRows: Record<string, unknown>[]): number[] {
    return deleteClaims.call(changeState(this), tableRows);
  }
  get(): Change[] {
    return collectChanges.call(changeState(this));
  }
  isDirty(): boolean {
    return this.get().some(
      (change) => change.records.length > 0 || change.deleteRecords.length > 0,
    );
  }
}
