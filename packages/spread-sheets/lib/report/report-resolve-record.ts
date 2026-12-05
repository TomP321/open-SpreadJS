import type { ReportState } from './report-state.ts';
import type { Field, Cell, RecordRef } from './changes.ts';
import { parseCellAddress } from './address.ts';

export function resolveRecord(
  this: ReportState,
  row: number,
  fields: Field[],
  forDelete: boolean,
): RecordRef | undefined {
  const originRows = (address: [number, number]): number[] =>
    (this.cellOrigins.get(`${address[0]},${address[1]}`) ?? [])
      .map(([r]) => r)
      .sort((a, b) => a - b);
  const dataRows = new Set<number>();
  const parsed: { field: Field; address: [number, number] }[] = [];
  for (const field of fields) {
    const address = parseCellAddress(field.formula);
    // An expression write-back formula binds no report cell (trial probe `e14`: it is
    // accepted but resolves to nothing in `getChanges` and never submits a value).
    if (!address) continue;
    parsed.push({ field, address });
    for (const r of originRows(address)) dataRows.add(r);
  }
  if (!fields.length) for (const r of this.boundDataRows()) dataRows.add(r);
  const sortedDataRows = [...dataRows].sort((a, b) => a - b);
  const bound = Math.max(1, sortedDataRows.filter((r) => r <= row).length);
  const pendingNew = this.changes.isInserted(row);
  const cells: Cell[] = [];
  const covering = new Map<string, unknown>();
  for (const { field, address } of parsed) {
    const rows = originRows(address);
    const ownCell = rows.includes(row) || pendingNew;
    const spanned = rows.find((r) => {
      // Only an expanded group cell forms a covering block (a plain list instance never does).
      const src = this.sourceCells.get(`${r},${address[1]}`);
      if (!src || src.type !== 'Group' || src.spillDirection === 'Horizontal')
        return false;
      const extent = Math.max(
        this.getSpan(r, address[1])?.rowCount ?? 1,
        this.contextExtents.get(`${r},${address[1]}`) ?? 1,
      );
      return r < row && row < r + extent;
    });
    const above = spanned ?? rows.filter((r) => r < row).pop();
    const ownValue = ownCell ? this.getValue(row, address[1]) : undefined;
    const ownTouched =
      ownCell &&
      (this.changes.isEdited(row, address[1]) ||
        (ownValue !== null && ownValue !== undefined && ownValue !== ''));
    let cellRow: number | undefined;
    let value: unknown;
    switch (true) {
      case Boolean(ownTouched):
      case rows.includes(row) && (forDelete || !pendingNew):
        cellRow = row;
        value = ownValue;
        break;
      case spanned !== undefined:
        cellRow = spanned;
        value = this.getValue(spanned, address[1]);
        break;
      case pendingNew && !field.isPrimary:
        cellRow = row;
        value = ownValue;
        break;
      case above !== undefined && !pendingNew:
        cellRow = above;
        value = this.getValue(above, address[1]);
        break;
      case Boolean(ownCell):
        cellRow = row;
        value = ownValue;
        break;
    }
    if (cellRow === undefined) continue;
    cells.push({
      field: field.dbColumnName,
      row: cellRow,
      col: address[1],
      value,
    });
    const nonEmpty = (item: unknown): boolean =>
      item !== null && item !== undefined && item !== '';
    if (cellRow !== row && nonEmpty(value))
      covering.set(field.dbColumnName, value);
  }
  if (!cells.length) return undefined;
  return { anchor: row, pendingNew, cells, covering, dataIndex: bound - 1 };
}
