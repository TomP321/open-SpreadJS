import type { ISlicerListener, ISlicerFilteredData } from './types.ts';
import type { GeneralSlicerData } from './general-data.ts';
import { SortState } from './dom-slicer-defaults.ts';
import type { SlicerStyle } from './styles.ts';
import { refreshItemSlicerDom } from './dom-item-render.ts';
import { clickItemSlicer } from './dom-item-click.ts';

/**
 * Lista DOM autonoma dei valori distinti di una colonna di dati dello slicer.
 * Crea l'elemento nel browser e chiama destroy quando non serve più.
 * @remarks Parziale: la lista usa uno stile fisso a colonna singola; lo stile personalizzato e il numero di colonne vengono memorizzati ma non applicati al rendering.
 */
export class ItemSlicer implements ISlicerListener {
  private props: Record<string, unknown>;
  private element: HTMLElement | null = null;
  private rendered = false;
  constructor(
    private slicerName: string,
    public slicerData: GeneralSlicerData | null,
    public columnName: string,
  ) {
    this.props = {
      captionName: columnName,
      columnCount: 1,
      itemHeight: 21,
      width: 180,
      height: 210,
      showHeader: true,
      sortState: SortState.ascending,
      showNoDataItems: true,
      showNoDataItemsInLast: true,
      visuallyNoDataItems: true,
      style: 'SlicerStyleLight1',
    };
    slicerData?.attachListener(this);
  }
  private prop<T>(key: string, value?: T): T | this {
    // The raw property bag is shared by typed fluent accessors; preserve the stored value.
    if (value === undefined) return this.props[key] as T;
    this.props[key] = value;
    this.refreshDOM();
    return this;
  }
  name(value?: string): string | this {
    if (value === undefined) return this.slicerName;
    this.slicerName = value;
    this.refreshDOM();
    return this;
  }
  captionName(value?: string): string | this {
    return this.prop('captionName', value);
  }
  columnCount(value?: number): number | this {
    return this.prop('columnCount', value);
  }
  itemHeight(value?: number): number | this {
    return this.prop('itemHeight', value);
  }
  width(value?: number): number | this {
    return this.prop('width', value);
  }
  height(value?: number): number | this {
    return this.prop('height', value);
  }
  showHeader(value?: boolean): boolean | this {
    return this.prop('showHeader', value);
  }
  sortState(value?: number): number | this {
    return this.prop('sortState', value);
  }
  showNoDataItems(value?: boolean): boolean | this {
    return this.prop('showNoDataItems', value);
  }
  showNoDataItemsInLast(value?: boolean): boolean | this {
    return this.prop('showNoDataItemsInLast', value);
  }
  visuallyNoDataItems(value?: boolean): boolean | this {
    return this.prop('visuallyNoDataItems', value);
  }
  style(value?: string | SlicerStyle): string | SlicerStyle | this {
    return this.prop('style', value);
  }
  // The style slot is raw (also accepts a SlicerStyle); preserve the existing getter contract.
  getStyleName(): string | undefined {
    return this.props.style as string;
  }
  /** @remarks Non implementato: gli elementi autonomi risultano sempre sbloccati. */
  isLocked(): boolean {
    return false;
  }
  /** @remarks Non implementato: restituisce sempre false. */
  disableResizingAndMoving(): boolean {
    return false;
  }
  /** @remarks Non implementato: restituisce sempre 1. */
  zoomFactor(): number {
    return 1;
  }
  /** Crea l'elemento del browser al primo utilizzo e lo aggiorna; chi lo usa deve montarlo. */
  getDOMElement(): HTMLElement {
    if (!this.element && typeof document !== 'undefined') {
      this.element = document.createElement('div');
      this.element.className = 'gc-slicer-container';
    }
    this.refreshDOM();
    return this.element!;
  }
  /** ISlicerListener surface (the data model calls these on changes). */
  onFiltered(_data: ISlicerFilteredData): void {
    this.refreshDOM();
  }
  onDataChanged(): void {
    this.refreshDOM();
  }
  onRowsChanged(): void {
    this.refreshDOM();
  }
  onColumnNameChanged(_oldName: string, _newName: string): void {
    this.refreshDOM();
  }
  onColumnRemoved(): void {
    this.slicerData = null;
  }
  onPropertyChanged(): void {
    this.refreshDOM();
  }
  /** Si scollega dal modello sorgente e rimuove l'elemento dal suo genitore. */
  destroy(): void {
    this.slicerData?.detachListener(this);
    this.element?.remove();
  }

  private refreshDOM(): void {
    refreshItemSlicerDom(this);
  }

  /** Inverte la selezione dell'elemento all'indice di visualizzazione (base zero); selezionare nessuno o tutti elimina il filtro della colonna. */
  handleClick(displayIndex: number): void {
    clickItemSlicer(this, displayIndex);
  }
  get isRendered(): boolean {
    return this.rendered;
  }
}
