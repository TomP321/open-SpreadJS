import { Worksheet } from '../worksheet.ts';
import { ownMembers } from '../not-implemented.ts';
import type { SerializationOptions } from '../sheet-common.ts';

export interface TemplateCell {
  type: 'List' | 'Group' | 'Summary' | 'Static' | 'Chart';
  binding?: string;
  spillDirection?: 'Vertical' | 'Horizontal' | 'None';
  aggregate?: 'Sum' | 'Avg' | 'Max' | 'Min' | 'Count';
  context?: { vertical?: string; horizontal?: string };
  filter?: unknown;
  sortOptions?: unknown;
  showCollapseButton?: boolean;
  initialExpansionState?: 'Expanded' | 'Collapsed';
  [key: string]: unknown;
}
export type PaginationSetting = {
  rowPagination?: { paginationDataCell: string; rowCountPerPage: number };
  titleRow?: { start: number; end: number };
  endRow?: { start: number; end: number };
  [key: string]: unknown;
};

/**
 * The editable worksheet that defines a report before data expansion.
 * Stores normal worksheet content plus per-cell bindings, pagination and data-entry rules.
 * @remarks Layout settings are preserved but report rendering with them is not implemented.
 * @example
 * const template = new GC.Spread.Report.TemplateSheet('Sales');
 * template.setTemplateCell(0, 0, { type: 'List', binding: 'Sales[Amount]' });
 */
export class TemplateSheet extends Worksheet {
  private cells = new Map<string, TemplateCell>();
  private pagination?: PaginationSetting;
  private layout?: object;
  private dataEntry?: object[];
  /** Stores a cloned template-cell descriptor at zero-based coordinates; use Table[Field] to bind a data column. */
  setTemplateCell(row: number, col: number, cell: TemplateCell): void { this.cells.set(`${row},${col}`, structuredClone(cell)); }
  /** Returns the stored descriptor (not a copy), or undefined for an unconfigured cell. */
  getTemplateCell(row: number, col: number): TemplateCell | undefined { return this.cells.get(`${row},${col}`); }
  entries(): [number, number, TemplateCell][] {
    return [...this.cells].map(([key, cell]) => {
      const [row, col] = key.split(',').map(Number);
      return [row!, col!, cell];
    });
  }
  /** Copies pagination settings; row bounds are zero-based and paginationDataCell is an A1 address. Full layout pagination is partial. */
  setPaginationSetting(value: PaginationSetting): void { this.pagination = structuredClone(value); }
  /** Returns the stored settings object, or undefined before assignment. */
  getPaginationSetting(): PaginationSetting | undefined { return this.pagination; }
  /** Copies layout metadata for JSON. @remarks Not implemented in report rendering; refresh throws when a layout is set. */
  setLayoutSetting(value: object): void { this.layout = structuredClone(value); }
  /** Returns the stored layout metadata, or undefined. */
  getLayoutSetting(): object | undefined { return this.layout; }
  /** Copies the data-entry rules that map generated cells to record fields for write-back. Arbitrary record layouts are not supported. */
  setDataEntrySetting(value: object[]): void { this.dataEntry = structuredClone(value); }
  /** Returns the stored data-entry rules, or undefined. */
  getDataEntrySetting(): object[] | undefined { return this.dataEntry; }
  /** Serializes the worksheet and template metadata, including binding descriptors under data.dataTable. */
  override toJSON(options: SerializationOptions = {}): Record<string, unknown> {
    const result = super.toJSON(options);
    // The base worksheet serializer creates a data dictionary in an opaque JSON record.
    const data = (result.data ??= {}) as Record<string, unknown>;
    // The SSJSON dataTable nests row and column dictionaries.
    const table = (data.dataTable ??= {}) as Record<string, Record<string, Record<string, unknown>>>;
    for (const [row, col, cell] of this.entries()) {
      const rowData = (table[row] ??= {});
      const node = (rowData[col] ??= {});
      node.bindingPath = structuredClone(cell);
    }
    result.templateSetting = { templateOptions: {}, containers: [],
      ...(this.layout ? { layoutSetting: this.layout } : {}),
      ...(this.dataEntry ? { dataEntrySetting: this.dataEntry } : {}),
      ...(this.pagination ? { paginationSetting: this.pagination } : {}) };
    result.type = 1;
    return result;
  }
  /** Replaces worksheet content and template descriptors from current or legacy template JSON. */
  override fromJSON(value: object): void {
    // Serialized template payloads are object-typed at the public API boundary.
    const json = structuredClone(value) as Record<string, unknown>;
    // SSJSON stores the cell dictionaries under data.dataTable.
    const data = json.data as { dataTable?: Record<string, Record<string, Record<string, unknown>>> } | undefined;
    this.cells.clear();
    for (const [row, columns] of Object.entries(data?.dataTable ?? {})) {
      for (const [col, node] of Object.entries(columns)) {
        if (node.bindingPath && typeof node.bindingPath === 'object') {
          // The template serializer stores a TemplateCell in each bindingPath object.
          this.setTemplateCell(Number(row), Number(col), node.bindingPath as TemplateCell);
          delete node.bindingPath;
        }
      }
    }
    super.fromJSON(json);
    // Legacy serialized templates carry the cells and settings in reportTemplate.
    const old = json.reportTemplate as { cells?: [number, number, TemplateCell][]; pagination?: PaginationSetting;
      layout?: object; dataEntry?: object[] } | undefined;
    for (const [row, col, cell] of old?.cells ?? []) this.setTemplateCell(row, col, cell);
    // Current serialized templates store these settings in templateSetting.
    const setting = json.templateSetting as { paginationSetting?: PaginationSetting; layoutSetting?: object;
      dataEntrySetting?: object[] } | undefined;
    this.pagination = setting?.paginationSetting ?? old?.pagination;
    this.layout = setting?.layoutSetting ?? old?.layout;
    this.dataEntry = setting?.dataEntrySetting ?? old?.dataEntry;
  }
}

// Declared on `TemplateSheet` in the official contract; the trial also mirrors
// the Worksheet data surface on derived sheets (`ownMembers`, TASK 105).
ownMembers(
  TemplateSheet,
  'getDataEntrySetting', 'getLayoutSetting', 'getPaginationSetting', 'getTemplateCell', 'setDataEntrySetting',
  'setLayoutSetting', 'setPaginationSetting', 'setTemplateCell',
);
