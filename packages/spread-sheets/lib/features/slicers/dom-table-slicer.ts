import { FloatingObject } from '../floating-objects.ts';
import type { Table } from '../tables.ts';
import { SortState } from './dom-slicer-defaults.ts';
import type { SlicerStyle } from './styles.ts';

/**
 * Variante di oggetto flottante che conserva il riferimento alla tabella e le impostazioni di visualizzazione dello slicer.
 * @remarks Parziale: memorizza le impostazioni ma non associa un modello dati
 * per il filtro né crea un elemento DOM autonomo come ItemSlicer.
 */
export class DOMTableSlicer extends FloatingObject {
  override typeName = '3';
  private innerProps: Record<string, unknown>;
  constructor(
    name: string,
    private table: Table,
    public columnName: string,
  ) {
    super(name, 50, 250, 186, 258);
    this.innerProps = {
      captionName: columnName,
      columnCount: 1,
      itemHeight: 21,
      showHeader: true,
      sortState: SortState.ascending,
      showNoDataItems: true,
      showNoDataItemsInLast: true,
      visuallyNoDataItems: true,
      style: 'SlicerStyleLight1',
      disableResizingAndMoving: false,
    };
  }
  private prop<T>(key: string, value?: T): T | this {
    // The raw property bag is shared by typed fluent accessors; preserve the stored value.
    if (value === undefined) return this.innerProps[key] as T;
    this.innerProps[key] = value;
    this._sheet?._view()?.schedule();
    return this;
  }
  captionName(value?: string): string | this {
    return this.prop('captionName', value);
  }
  columnCount(value?: number): number | this {
    return this.prop('columnCount', value);
  }
  disableResizingAndMoving(value?: boolean): boolean | this {
    return this.prop('disableResizingAndMoving', value);
  }
  itemHeight(value?: number): number | this {
    return this.prop('itemHeight', value);
  }
  override name(value?: string): string | this {
    // The inherited fluent getter has an unknown return type.
    if (value === undefined) return super.name() as string;
    super.name(value);
    return this;
  }
  showHeader(value?: boolean): boolean | this {
    return this.prop('showHeader', value);
  }
  showNoDataItems(value?: boolean): boolean | this {
    return this.prop('showNoDataItems', value);
  }
  showNoDataItemsInLast(value?: boolean): boolean | this {
    return this.prop('showNoDataItemsInLast', value);
  }
  sortState(value?: number): number | this {
    return this.prop('sortState', value);
  }
  style(value?: string | SlicerStyle): string | SlicerStyle | this {
    return this.prop('style', value);
  }
  visuallyNoDataItems(value?: boolean): boolean | this {
    return this.prop('visuallyNoDataItems', value);
  }
  /** @remarks Non implementato: restituisce una stringa vuota invece di un'immagine. */
  toImageSrc(): string {
    return '';
  }
  /** @remarks Non implementato: la promessa si risolve con una stringa vuota. */
  toImageSrcAsync(): Promise<string> {
    return Promise.resolve('');
  }
  getTable(): Table {
    return this.table;
  }
}
