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
 * Il foglio modificabile che definisce un report prima dell'espansione dei dati.
 * Memorizza il normale contenuto del foglio, più i binding per cella, la paginazione e le regole di inserimento dati.
 * @remarks Non implementato: le impostazioni del layout sono conservate ma la renderizzazione del report che le usa non è implementata.
 * @example
 * const template = new GC.Spread.Report.TemplateSheet('Sales');
 * template.setTemplateCell(0, 0, { type: 'List', binding: 'Sales[Amount]' });
 */
export class TemplateSheet extends Worksheet {
  private cells = new Map<string, TemplateCell>();
  private pagination?: PaginationSetting;
  private layout?: object;
  private dataEntry?: object[];
  /** Memorizza una copia del descrittore della cella del template alle coordinate a partire da zero; usa Table[Field] per associare una colonna dati. */
  setTemplateCell(row: number, col: number, cell: TemplateCell): void {
    this.cells.set(`${row},${col}`, structuredClone(cell));
  }
  /** Restituisce il descrittore memorizzato (non una copia), oppure undefined per una cella non configurata. */
  getTemplateCell(row: number, col: number): TemplateCell | undefined {
    return this.cells.get(`${row},${col}`);
  }
  entries(): [number, number, TemplateCell][] {
    return [...this.cells].map(([key, cell]) => {
      const [row, col] = key.split(',').map(Number);
      return [row!, col!, cell];
    });
  }
  /** Copia le impostazioni di paginazione; gli estremi delle righe partono da zero e paginationDataCell è un indirizzo A1. La paginazione del layout completo è parziale. */
  setPaginationSetting(value: PaginationSetting): void {
    this.pagination = structuredClone(value);
  }
  /** Restituisce l'oggetto delle impostazioni memorizzate, oppure undefined prima dell'assegnazione. */
  getPaginationSetting(): PaginationSetting | undefined {
    return this.pagination;
  }
  /** Copia i metadati del layout per JSON. @remarks Non implementato nella renderizzazione del report; refresh lancia un'eccezione quando è impostato un layout. */
  setLayoutSetting(value: object): void {
    this.layout = structuredClone(value);
  }
  /** Restituisce i metadati del layout memorizzati, oppure undefined. */
  getLayoutSetting(): object | undefined {
    return this.layout;
  }
  /** Copia le regole di inserimento dati che associano le celle generate ai campi dei record per la riscrittura. I layout arbitrari dei record non sono supportati. */
  setDataEntrySetting(value: object[]): void {
    this.dataEntry = structuredClone(value);
  }
  /** Restituisce le regole di inserimento dati memorizzate, oppure undefined. */
  getDataEntrySetting(): object[] | undefined {
    return this.dataEntry;
  }
  /** Serializza il foglio e i metadati del template, inclusi i descrittori di binding in data.dataTable. */
  override toJSON(options: SerializationOptions = {}): Record<string, unknown> {
    const result = super.toJSON(options);
    // The base worksheet serializer creates a data dictionary in an opaque JSON record.
    const data = (result.data ??= {}) as Record<string, unknown>;
    // The SSJSON dataTable nests row and column dictionaries.
    const table = (data.dataTable ??= {}) as Record<
      string,
      Record<string, Record<string, unknown>>
    >;
    for (const [row, col, cell] of this.entries()) {
      const rowData = (table[row] ??= {});
      const node = (rowData[col] ??= {});
      node.bindingPath = structuredClone(cell);
    }
    result.templateSetting = {
      templateOptions: {},
      containers: [],
      ...(this.layout ? { layoutSetting: this.layout } : {}),
      ...(this.dataEntry ? { dataEntrySetting: this.dataEntry } : {}),
      ...(this.pagination ? { paginationSetting: this.pagination } : {}),
    };
    result.type = 1;
    return result;
  }
  /** Sostituisce il contenuto del foglio e i descrittori del template da JSON del template attuale o legacy. */
  override fromJSON(value: object): void {
    // Serialized template payloads are object-typed at the public API boundary.
    const json = structuredClone(value) as Record<string, unknown>;
    // SSJSON stores the cell dictionaries under data.dataTable.
    const data = json.data as
      | { dataTable?: Record<string, Record<string, Record<string, unknown>>> }
      | undefined;
    this.cells.clear();
    for (const [row, columns] of Object.entries(data?.dataTable ?? {})) {
      for (const [col, node] of Object.entries(columns)) {
        if (node.bindingPath && typeof node.bindingPath === 'object') {
          // The template serializer stores a TemplateCell in each bindingPath object.
          this.setTemplateCell(
            Number(row),
            Number(col),
            node.bindingPath as TemplateCell,
          );
          delete node.bindingPath;
        }
      }
    }
    super.fromJSON(json);
    // Legacy serialized templates carry the cells and settings in reportTemplate.
    const old = json.reportTemplate as
      | {
          cells?: [number, number, TemplateCell][];
          pagination?: PaginationSetting;
          layout?: object;
          dataEntry?: object[];
        }
      | undefined;
    for (const [row, col, cell] of old?.cells ?? [])
      this.setTemplateCell(row, col, cell);
    // Current serialized templates store these settings in templateSetting.
    const setting = json.templateSetting as
      | {
          paginationSetting?: PaginationSetting;
          layoutSetting?: object;
          dataEntrySetting?: object[];
        }
      | undefined;
    this.pagination = setting?.paginationSetting ?? old?.pagination;
    this.layout = setting?.layoutSetting ?? old?.layout;
    this.dataEntry = setting?.dataEntrySetting ?? old?.dataEntry;
  }
}

// Declared on `TemplateSheet` in the official contract; the trial also mirrors
// the Worksheet data surface on derived sheets (`ownMembers`, TASK 105).
ownMembers(
  TemplateSheet,
  'getDataEntrySetting',
  'getLayoutSetting',
  'getPaginationSetting',
  'getTemplateCell',
  'setDataEntrySetting',
  'setLayoutSetting',
  'setPaginationSetting',
  'setTemplateCell',
);
