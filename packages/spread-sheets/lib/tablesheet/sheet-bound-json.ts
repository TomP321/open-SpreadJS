import { type SheetState } from './sheet-state.ts';

export function _serializeBuiltInNames(
  this: SheetState,
  json: Record<string, unknown>,
): void {
  // SSJSON names hold defined-name records; Array.isArray does not encode their element shape.
  const own = (Array.isArray(json.names) ? json.names : []) as {
    name?: string;
  }[];
  const builtIn = [
    {
      name: '@',
      formula: `${this.name()}!A1`,
      row: 0,
      col: 0,
      isReadOnly: false,
    },
    {
      name: 'AutoId',
      formula: `MAX(OFFSET(${this.name()}!$A$1,0,COLUMN()-1,ROW()-1,1))+1`,
      row: 0,
      col: 0,
      isReadOnly: false,
    },
  ];
  json.names = [
    ...builtIn,
    ...own.filter((entry) => entry.name !== '@' && entry.name !== 'AutoId'),
  ];
}

export function _serializeBoundCells(
  this: SheetState,
  json: Record<string, unknown>,
): void {
  if (!this.view) return;
  const writeArea = (
    areaName: string,
    area: number,
    rowCount: number,
  ): void => {
    // Existing SSJSON area/dataTable sections use the same sparse record shape as the new ones.
    const areaJson = (json[areaName] ??= {}) as Record<string, unknown>;
    const dataTable = (areaJson.dataTable ??= {}) as Record<
      string,
      Record<string, Record<string, unknown>>
    >;
    for (let row = 0; row < rowCount; row++) {
      for (let col = 0; col < this.getColumnCount(); col++) {
        const value = this.getValue(row, col, area);
        if (value === undefined || value === null) continue;
        const cells = (dataTable[row] ??= {});
        (cells[col] ??= {}).value = value;
      }
    }
    if (!Object.keys(dataTable).length) delete areaJson.dataTable;
  };
  writeArea('data', 3, this.view.visibleLength());
  writeArea('colHeaderData', 1, this.getRowCount(1));
  // The no-index lookup returns the column array.
  const columns = this.view.getColumn() as Record<string, unknown>[];
  // SSJSON columns are descriptor records in the open JSON object.
  const saved = (json.columns ??= []) as Record<string, unknown>[];
  columns.forEach((column, index) => {
    const field = column.value ?? column.name;
    const entry = (saved[index + this.groupColumns().length] ??= {});
    if (field !== undefined) entry.name = field;
    if (column.caption !== undefined) entry.displayName = column.caption;
    if (column.width !== undefined) entry.width = column.width;
  });
}
