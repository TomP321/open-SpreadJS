import type { Table } from './table.ts';
import type { ViewState } from './view-state.ts';

export function updateViewColumns(this: ViewState, table: Table): void {
  if (this.defaultColumns) {
    this.columnInfos = Object.values(table.columns ?? {}).map((column) => ({
      ...column,
      width: column.width ?? this.options?.defaultColumnWidth ?? 60,
    }));
  } else if (this.explicitColumns) {
    this.columnInfos = this.columnInfos.map((column) => {
      const original = this.explicitColumns?.find(
        (item) =>
          (typeof item === 'string' ? item : (item.value ?? item.name)) ===
          (column.value ?? column.name),
      );
      const field =
        typeof original === 'string'
          ? original
          : (original?.value ?? original?.name);
      const metadata =
        typeof field === 'string' ? this.table?.columns?.[field] : undefined;
      if (!metadata || !original) return column;
      const explicit = typeof original === 'string' ? {} : original;
      return {
        ...metadata,
        ...column,
        ...explicit,
        width: explicit.width ?? metadata.width ?? column.width,
      };
    });
  }
}
