import type { Workbook } from '../workbook.ts';
import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { CustomDocumentProperty } from './workbook-manager-types.ts';
import { vtRecord } from './custom-doc-props-value.ts';
import { restoreCustomDocProps } from './custom-doc-props-json.ts';

/**
 * Memorizza i metadati personalizzati del documento per nome e i relativi record delle proprietà JSON.
 * @example
 * workbook.docProps.customDocPropsManager.add('Reviewed', true);
 */
export class CustomDocPropsManager {
  private readonly props = new Map<string, CustomDocumentProperty>();
  /** The workbook's OOXML property records, keeping `fmtid`/`pid` of imported files. */
  private records = new Map<string, JsonRecord>();
  private pid = 1;
  constructor(private readonly workbook?: Workbook) {
    void this.workbook;
  }
  private _record(name: string): JsonRecord | undefined {
    return this.records.get(name);
  }
  /** Inserisce o sostituisce una proprietà; i nomi vuoti e i valori undefined vengono ignorati. Le date sono conservate nel passaggio da e verso JSON come stringhe ISO. @remarks Non implementato: proprietà di destinazione del collegamento. */
  add(
    propName: string,
    value: string | number | boolean | Date | undefined,
    isLinkTarget?: boolean,
  ): void {
    const name = String(propName ?? '');
    if (!name || value === undefined) return;
    // A link-target property is stored outside the custom-property list the trial
    // exposes through `all`/`get`/JSON, so it is not visible here either.
    if (isLinkTarget) return;
    const stored =
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      value instanceof Date
        ? value
        : String(value);
    const property: CustomDocumentProperty = { name, value: stored };
    const existing = this.records.get(name);
    if (!existing) {
      this.pid += 1;
      this.records.set(name, {
        fmtid: '{D5CDD505-2E9C-101B-9397-08002B2CF9AE}',
        pid: String(this.pid),
        name,
        propertyItemChildElement: vtRecord(stored),
      });
    } else existing.propertyItemChildElement = vtRecord(stored);
    this.props.set(name, property);
  }
  /** Restituisce l’oggetto della proprietà memorizzato (non una copia), oppure undefined se il nome è sconosciuto. */
  get(propName: string): CustomDocumentProperty | undefined {
    return this.props.get(String(propName));
  }
  /** Legge gli oggetti delle proprietà memorizzate (undefined se vuoto), oppure sostituisce l’intero elenco e rinumera i relativi record JSON. */
  all(props?: CustomDocumentProperty[]): CustomDocumentProperty[] | undefined {
    if (props === undefined)
      return this.props.size ? [...this.props.values()] : undefined;
    const next = new Map<string, CustomDocumentProperty>();
    const nextRecords = new Map<string, JsonRecord>();
    // The trial renumbers the records from 2 whenever the list is replaced.
    this.pid = 1;
    for (const given of props) {
      const name = String(given?.name ?? '');
      if (!name) continue;
      const value = given.value === undefined ? '' : given.value;
      const record = {
        fmtid: '{D5CDD505-2E9C-101B-9397-08002B2CF9AE}',
        pid: String((this.pid += 1)),
        name,
        propertyItemChildElement: vtRecord(value),
      };
      next.set(name, { name, value });
      nextRecords.set(name, record);
    }
    this.props.clear();
    this.records.clear();
    for (const [name, property] of next) this.props.set(name, property);
    for (const [name, record] of nextRecords) this.records.set(name, record);
    return [...next.values()];
  }
  remove(propName: string): void {
    const name = String(propName);
    this.props.delete(name);
    this.records.delete(name);
  }
  /** Rimuove tutte le proprietà e azzera il contatore degli identificativi per i record futuri. */
  clear(): void {
    this.props.clear();
    this.records.clear();
    // After a clear the trial numbers the next property from 2 again.
    this.pid = 1;
  }
  /** @internal `docPropsCustom` records, `undefined` while there are none. */
  _toJSON(): JsonRecord[] | undefined {
    return this.records.size
      ? [...this.records.values()].map((record) => clone(record))
      : undefined;
  }
  /** @internal Reads imported `docPropsCustom` records back into the store. */
  _fromJSON(records: unknown): void {
    // The helper operates on the original private state, not a copy.
    restoreCustomDocProps.call(
      this as unknown as ThisParameterType<typeof restoreCustomDocProps>,
      records,
    );
  }
}
