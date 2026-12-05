import type { ReportState } from './report-state.ts';
import { notImplemented } from '../not-implemented.ts';

export function submitRecords(this: ReportState): void {
  const changes = this.changes.get();
  for (const change of changes) {
    const table = this.data?.tables[change.rule.tableName];
    if (!table) {
      if (change.records.length || change.deleteRecords.length)
        notImplemented(
          'GC.Spread.Report.ReportSheet.submit missing data table',
        );
      continue;
    }
    // The trial removes the claimed rows first, then lets each record write back (through its
    // primary values) onto the first remaining row matching them (via the group block it
    // belongs to); records without a match are appended. Remote tables take the same local
    // write-back path when no remote endpoints are configured (TASK 48 probe e6).
    const claimed = new Set(
      this.changes.deleteClaims(
        Array.from({ length: table.rowCount() }, (_, index) =>
          table.get(index)!,
        ),
      ),
    );
    for (const index of [...claimed].sort((a, b) => b - a))
      table.removeItems([index]);
    const rows = () =>
      Array.from({ length: table.rowCount() }, (_, index) => table.get(index)!);
    for (const record of change.records) {
      const primaryFields = change.rule.fields.filter(
        (field) => field.isPrimary,
      );
      const primaries: { name: string; value: unknown }[] = [];
      for (const field of primaryFields) {
        const info = record.info[field.dbColumnName];
        if (!info) continue;
        const own = this.getValue(info.row, info.col);
        const value =
          own !== null && own !== undefined && own !== ''
            ? own
            : this.resolveCovering(info.row, field);
        if (value !== undefined && value !== null && value !== '')
          primaries.push({ name: field.dbColumnName, value });
      }
      if (!primaries.length || primaries.length !== primaryFields.length)
        continue;
      let hasValue = false;
      for (const value of Object.values(record.entity))
        if (value !== null && value !== undefined && value !== '')
          hasValue = true;
      if (!hasValue) continue;
      const index = rows().findIndex((row) =>
        primaries.every((primary) =>
          Object.is(row[primary.name], primary.value),
        ),
      );
      if (index < 0) {
        const entity: Record<string, unknown> = { ...record.entity };
        for (const field of change.rule.fields) {
          const info = record.info[field.dbColumnName];
          if (info?.state === 'new')
            entity[field.dbColumnName] = this.getValue(info.row, info.col);
        }
        table.insertItem(table.rowCount(), entity);
        continue;
      }
      const values: Record<string, unknown> = {};
      for (const field of change.rule.fields) {
        const info = record.info[field.dbColumnName];
        if (!info) continue;
        // 'new' cells write their value through even when empty (trial ed6: the pending blank
        // sets the matched row's field to blank); other cells write their non-empty values.
        if (info.state === 'new') {
          values[field.dbColumnName] = this.getValue(info.row, info.col);
          continue;
        }
        const value = record.entity[field.dbColumnName];
        if (value !== null && value !== undefined && value !== '')
          values[field.dbColumnName] = value;
      }
      table.updateItem(index, values);
    }
  }
  this.changes.clear();
}
