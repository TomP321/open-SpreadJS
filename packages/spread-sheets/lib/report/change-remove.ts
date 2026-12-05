import type { ChangeState } from './change-state.ts';
import type { Rule, Claim, TableRows } from './change-types.ts';
import { empty, sigOf } from './change-values.ts';

export function removeRecord(
  this: ChangeState,
  row: number,
  col: number,
  tableRows: TableRows,
): void {
  const pending = this.pendings.find(
    (item) => item.row === row && !item.dropped,
  );
  if (pending) {
    // Deleting the blank row itself discards the pending record and its edits (trial ed1/e4).
    pending.dropped = true;
    this.dropEditedCells(row);
  } else {
    // Data-entry settings are exposed as object[] but consumed as report rules.
    const rules = (this.rules() ?? []) as Rule[];
    const claims: Claim[] = [];
    for (const rule of rules) {
      const primaries: {
        name: string;
        value: unknown;
        row: number;
        col: number;
      }[] = [];
      for (const field of rule.fields.filter((item) => item.isPrimary)) {
        const ref = this.resolve?.(row, [field], true);
        const cell =
          ref?.cells.find((item) => item.field === field.dbColumnName) ??
          ref?.cells[0];
        if (!cell || !ref) continue;
        const value = !empty(cell.value)
          ? cell.value
          : ref.covering.get(field.dbColumnName);
        if (!empty(value))
          primaries.push({
            name: field.dbColumnName,
            value,
            row: cell.row,
            col: cell.col,
          });
      }
      if (!primaries.length) continue;
      const sig = sigOf(
        new Map(primaries.map((item) => [item.name, item.value])),
      );
      if (claims.some((claim) => claim.rule === rule.name && claim.sig === sig))
        continue;
      const ref = this.resolve?.(row, rule.fields, true);
      claims.push({
        rule: rule.name,
        primaries,
        sig,
        target: ref?.dataIndex ?? row,
      });
    }
    const taken = new Set<number>();
    for (const claim of claims) {
      const match = tableRows()
        .map((row2, index) => ({ row2, index }))
        .find(
          (entry) =>
            !taken.has(entry.index) &&
            claim.primaries.every((primary) =>
              Object.is(entry.row2[primary.name], primary.value),
            ),
        );
      claim.target = match ? match.index : claim.target;
      taken.add(claim.target);
    }
    // Cancel rule (trial e11/ed5/ed6): another live record already claiming the same primary
    // values wins, and this delete is discarded.
    const sigs = new Map<string, Set<string>>();
    const addSigs = (at: number): void => {
      for (const rule of rules) {
        const values = this.primaryValues(at, rule);
        if (!values.size) continue;
        const set = sigs.get(rule.name) ?? new Set<string>();
        set.add(sigOf(values));
        sigs.set(rule.name, set);
      }
    };
    for (const item of this.pendings)
      if (!item.dropped && item.row !== row) addSigs(item.row);
    for (const edited of this.editedRows()) if (edited !== row) addSigs(edited);
    const kept = claims.filter(
      (claim) => !sigs.get(claim.rule)?.has(claim.sig),
    );
    // Cancel rule (trial e3/ed9): with a claim kept for a rule, an edited pending insert that
    // resolves no primary value of that rule cancels out with the deleted record it filled in.
    if (kept.length)
      for (const item of this.pendings) {
        if (item.dropped || item.row === row || !this.rowEdited(item.row))
          continue;
        if (
          kept.some(
            (claim) =>
              !this.primaryValues(
                item.row,
                rules.find((rule) => rule.name === claim.rule)!,
              ).size,
          )
        ) {
          item.dropped = true;
          this.dropEditedCells(item.row);
        }
      }
    this.deletes.push(...kept);
  }
  this.shift(row, -1);
}

export function deleteClaims(
  this: ChangeState,
  tableRows: Record<string, unknown>[],
): number[] {
  const taken = new Set<number>();
  for (const claim of this.deletes) {
    const match = tableRows
      .map((row, index) => ({ row, index }))
      .find(
        (entry) =>
          !taken.has(entry.index) &&
          claim.primaries.every((primary) =>
            Object.is(entry.row[primary.name], primary.value),
          ),
      );
    taken.add(match ? match.index : claim.target);
  }
  return [...taken]
    .filter((index) => index >= 0 && index < tableRows.length)
    .sort((a, b) => b - a);
}
