import { notImplemented } from '../not-implemented.ts';
import { parseFormula } from '../calc/parser.ts';
import { convertSchemaValue } from './schema.ts';
import type { Row } from './types.ts';
import type { TableState } from './table-state.ts';

export function loadTableRows(this: TableState, data: unknown): Row[] {
  const schema = this.options.schema;
  this.formulas.clear();
  for (const [name, column] of Object.entries(schema?.columns ?? {})) {
    if (column.dataType === 'formula' && typeof column.value === 'string') {
      this.formulas.set(name, parseFormula(column.value));
    }
  }
  if (schema?.dataPath) {
    // The configured path addresses dynamic properties; keep optional property access, including on primitives.
    for (const part of schema.dataPath.split('.'))
      data = (data as Record<string, unknown> | null)?.[part];
  }
  if (!Array.isArray(data))
    return notImplemented('GC.Data.Table.fetch non-array data');
  this.revision++;
  // The data schema supplies row objects; Array.isArray verifies the container, not its elements.
  const sourceRows = data as Row[];
  this.sourceRows = sourceRows;
  this.sourceItems.clear();
  this.childParents.clear();
  const hierarchy = schema?.hierarchy;
  const sourceParents = new Map<Row, Row>();
  const sources: Row[] = [];
  const visit = (items: Row[], parent?: Row): void => {
    for (const item of items) {
      sources.push(item);
      if (parent) sourceParents.set(item, parent);
      const children =
        hierarchy?.type === 'ChildrenPath' ? item[hierarchy.column] : undefined;
      // ChildrenPath declares the nested arrays to be rows under the same schema.
      if (Array.isArray(children)) visit(children as Row[], item);
    }
  };
  visit(sourceRows);
  if (schema?.columns) {
    this.rows = sources.map((source) => {
      const aliases = new Map(
        Object.entries(schema.columns!).map(([name, column]) => [
          String(column.dataName ?? name),
          name,
        ]),
      );
      const row: Row = Object.fromEntries(
        Object.entries(source).map(([key, value]) => [
          aliases.get(key) ?? key,
          value,
        ]),
      );
      for (const [name, column] of Object.entries(schema.columns!)) {
        if (column.dataType === 'formula') continue;
        const sourceName = String(column.dataName ?? name);
        const raw = source[sourceName];
        if (raw === undefined) continue;
        row[name] = convertSchemaValue(raw, column);
      }
      this.sourceItems.set(row, source);
      return row;
    });
  } else {
    this.rows = hierarchy?.type === 'ChildrenPath' ? sources : sourceRows;
    if (hierarchy?.type === 'ChildrenPath')
      for (const row of sources) this.sourceItems.set(row, row);
  }
  if (hierarchy?.type === 'ChildrenPath') {
    const bySource = new Map(
      this.rows.map((row) => [this.sourceItems.get(row) ?? row, row]),
    );
    for (const [child, parent] of sourceParents) {
      const childRow = bySource.get(child),
        parentRow = bySource.get(parent);
      if (childRow && parentRow) this.childParents.set(childRow, parentRow);
    }
  }
  this.remoteSnapshot = this.options.remote
    ? this.rows.map((row) => {
        const source = this.sourceItems.get(row);
        return {
          row,
          values: { ...row },
          source,
          sourceValues: source && { ...source },
        };
      })
    : [];
  this.changes.clear();
  this.sourceIndexes = new Map(this.rows.map((row, index) => [row, index]));
  this.nextSourceIndex = this.rows.length;
  this.columns = {};
  const names = [
    ...new Set([
      ...this.rows.flatMap((row) => Object.keys(row)),
      ...Object.keys(schema?.columns ?? {}),
    ]),
  ];
  const viewMetadata = [
    'type',
    'caption',
    'width',
    'style',
    'conditionalFormats',
    'validator',
    'isPrimaryKey',
    'readonly',
    'required',
    'defaultValue',
    'headerStyle',
    'visible',
    'headerFit',
    'dataType',
    'dataMap',
    'lookup',
    'showNullAs',
    'showEmptyAs',
  ];
  for (const name of names) {
    const definition = schema?.columns?.[name];
    const metadata = Object.fromEntries(
      viewMetadata
        .filter((key) => definition?.[key] !== undefined)
        .map((key) => [key, definition![key]]),
    );
    if (Array.isArray(definition?.lookup) && !definition.style) {
      metadata.style = {
        cellType: { type: 'combobox', items: definition.lookup },
      };
    }
    this.columns[name] = {
      name,
      value: name,
      ...(definition?.dataType === 'formula' ? { readonly: true } : {}),
      ...metadata,
    };
  }
  return schema?.columns ? this.rows.map((row) => ({ ...row })) : this.rows;
}
