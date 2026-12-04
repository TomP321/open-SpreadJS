import type { ISlicerListener, ISlicerFilteredData } from './types.ts';
import type { GeneralSlicerData } from './general-data.ts';
import { SortState } from './dom-slicer-defaults.ts';
import type { SlicerStyle } from './styles.ts';
import { refreshItemSlicerDom } from './dom-item-render.ts';
import { clickItemSlicer } from './dom-item-click.ts';

/**
 * Standalone DOM list of distinct values in a slicer data column.
 * Create the element in a browser and call destroy when it is no longer needed.
 * @remarks The list uses fixed single-column styling; custom style and column-count settings are stored but not rendered.
 */
export class ItemSlicer implements ISlicerListener {
  private props: Record<string, unknown>;
  private element: HTMLElement | null = null;
  private rendered = false;
  constructor(private slicerName: string, public slicerData: GeneralSlicerData | null, public columnName: string) {
    this.props = {
      captionName: columnName, columnCount: 1, itemHeight: 21, width: 180, height: 210,
      showHeader: true, sortState: SortState.ascending, showNoDataItems: true,
      showNoDataItemsInLast: true, visuallyNoDataItems: true, style: 'SlicerStyleLight1',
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
  captionName(value?: string): string | this { return this.prop('captionName', value); }
  columnCount(value?: number): number | this { return this.prop('columnCount', value); }
  itemHeight(value?: number): number | this { return this.prop('itemHeight', value); }
  width(value?: number): number | this { return this.prop('width', value); }
  height(value?: number): number | this { return this.prop('height', value); }
  showHeader(value?: boolean): boolean | this { return this.prop('showHeader', value); }
  sortState(value?: number): number | this { return this.prop('sortState', value); }
  showNoDataItems(value?: boolean): boolean | this { return this.prop('showNoDataItems', value); }
  showNoDataItemsInLast(value?: boolean): boolean | this { return this.prop('showNoDataItemsInLast', value); }
  visuallyNoDataItems(value?: boolean): boolean | this { return this.prop('visuallyNoDataItems', value); }
  style(value?: string | SlicerStyle): string | SlicerStyle | this { return this.prop('style', value); }
  // The style slot is raw (also accepts a SlicerStyle); preserve the existing getter contract.
  getStyleName(): string | undefined { return this.props.style as string; }
  /** @remarks Not implemented: standalone items always report unlocked. */
  isLocked(): boolean { return false; }
  /** @remarks Not implemented: always returns false. */
  disableResizingAndMoving(): boolean { return false; }
  /** @remarks Not implemented: always returns 1. */
  zoomFactor(): number { return 1; }
  /** Lazily creates and refreshes the browser element; the caller is responsible for mounting it. */
  getDOMElement(): HTMLElement {
    if (!this.element && typeof document !== 'undefined') {
      this.element = document.createElement('div');
      this.element.className = 'gc-slicer-container';
    }
    this.refreshDOM();
    return this.element!;
  }
  /** ISlicerListener surface (the data model calls these on changes). */
  onFiltered(_data: ISlicerFilteredData): void { this.refreshDOM(); }
  onDataChanged(): void { this.refreshDOM(); }
  onRowsChanged(): void { this.refreshDOM(); }
  onColumnNameChanged(_oldName: string, _newName: string): void { this.refreshDOM(); }
  onColumnRemoved(): void { this.slicerData = null; }
  onPropertyChanged(): void { this.refreshDOM(); }
  /** Detaches from the source model and removes the element from its parent. */
  destroy(): void { this.slicerData?.detachListener(this); this.element?.remove(); }

  private refreshDOM(): void {
    refreshItemSlicerDom(this);
  }

  /** Toggles the item at a zero-based display index; selecting none or all clears the column filter. */
  handleClick(displayIndex: number): void {
    clickItemSlicer(this, displayIndex);
  }
  get isRendered(): boolean { return this.rendered; }
}
