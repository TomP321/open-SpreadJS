import type { ChangeState } from './change-state.ts';
import type { Rule, Change, RecordInfo, FieldInfo } from './change-types.ts';
import { empty, sigOf } from './change-values.ts';

export function collectChanges(this: ChangeState): Change[] {
  // TemplateSheet exposes data-entry settings as object[]; their report rule shape is known here.
  return ((this.rules() ?? []) as Rule[]).map((rule) => {
    const records = new Map<string, RecordInfo>();
    const claimed = new Set<string>();
    const rows = new Set<number>(this.editedRows());
    for (const item of this.pendings)
      if (!item.dropped && this.primaryValues(item.row, rule).size)
        rows.add(item.row);
    if (rule.includeUnmodified)
      for (const row of this.sheet.boundDataRows()) rows.add(row);
    for (const row of [...rows].sort((a, b) => a - b)) {
      const pendingNew = this.pendings.some(
        (item) => item.row === row && !item.dropped,
      );
      const resolved = this.recordCells(row, rule.fields);
      const primaries = this.primaryValues(row, rule);
      const sig = primaries.size ? sigOf(primaries) : undefined;
      const changed = [...resolved.values()].some((cell) =>
        this.originals.has(`${cell.row},${cell.col}`),
      );
      // A pending insert binds no data record until it resolves every primary value (trial e3/e12).
      if (pendingNew && !sig) continue;
      if (!changed && !rule.includeUnmodified && !(pendingNew && sig)) continue;
      if (sig) {
        if (claimed.has(sig)) continue;
        claimed.add(sig);
      }
      const entity: Record<string, unknown> = {};
      const info: Record<string, FieldInfo> = {};
      let hasEmpty = false;
      for (const field of rule.fields) {
        const cell = resolved.get(field.dbColumnName);
        if (!cell) continue;
        const cellKey = `${cell.row},${cell.col}`;
        const changedCell = this.originals.has(cellKey);
        const isOwnCell = cell.row === row;
        let state: FieldInfo['state'] = 'normal';
        if (changedCell) state = 'updated';
        else if (pendingNew && isOwnCell && empty(cell.value)) state = 'new';
        if (empty(cell.value)) hasEmpty = true;
        if (!empty(cell.value) || changedCell)
          entity[field.dbColumnName] = cell.value;
        const previous = changedCell ? this.originals.get(cellKey) : undefined;
        info[field.dbColumnName] = {
          ...(changedCell && !empty(previous) ? { oldValue: previous } : {}),
          state,
          row: cell.row,
          col: cell.col,
        };
      }
      if (rule.skipRecordWithEmptyValue && hasEmpty) continue;
      if (Object.keys(info).length)
        records.set(sig ?? `row:${row}`, { entity, info });
    }
    const deleteRecords: RecordInfo[] = this.deletes
      .filter((claim) => claim.rule === rule.name)
      .map((claim) => {
        const entity: Record<string, unknown> = {};
        const info: Record<string, FieldInfo> = {};
        for (const primary of claim.primaries) {
          entity[primary.name] = primary.value;
          info[primary.name] = {
            state: 'normal',
            row: primary.row,
            col: primary.col,
          };
        }
        return { entity, info };
      });
    return { records: [...records.values()], deleteRecords, rule };
  });
}
