import { type Worksheet } from '../worksheet.ts';
import { type IOutlineColumnOptions } from './outline-column-types.ts';
import { outlineColumnSetCheckStatus } from './outline-column-check.ts';
import { outlineColumnSetCollapsed, outlineColumnHiddenRows, outlineColumnApplyVisibility } from './outline-column-visibility.ts';
import { outlineColumnIndent, outlineColumnGroup, outlineColumnParent } from './outline-column-hierarchy.ts';
import { outlineColumnSyncJSON, outlineColumnEnsureLoaded } from './outline-column-json.ts';

export class OutlineColumn {
  private _options: IOutlineColumnOptions = {};
  private _checked: boolean[] | null = null;
  private _collapsed: boolean[] = [];
  private _loaded = false;

  constructor(private sheet: Worksheet) {}

  options(): IOutlineColumnOptions;
  options(outlineColumnOptions: IOutlineColumnOptions): this;
  options(outlineColumnOptions?: IOutlineColumnOptions): IOutlineColumnOptions | this {
    this._ensureLoaded();
    if (outlineColumnOptions === undefined) return { ...this._options };
    this._options = { ...outlineColumnOptions };
    if (outlineColumnOptions.showCheckBox && this._checked === null)
      this._checked = this._resize([], this.sheet.getRowCount(), false);
    this._syncJSON(false);
    return this;
  }

  getCheckStatus(row?: number): unknown {
    this._ensureLoaded();
    const count = this.sheet.getRowCount();
    if (this._checked === null) return row === undefined ? new Array(count).fill(null) : null;
    this._resize(this._checked, count, false);
    return row === undefined ? [...this._checked] : (this._checked[row] ?? false);
  }

  getCollapsed(row?: number): unknown {
    this._ensureLoaded();
    const count = this.sheet.getRowCount();
    this._resize(this._collapsed, count, false);
    return row === undefined ? [...this._collapsed] : (this._collapsed[row] ?? false);
  }

  setCheckStatus(row: number, checkStatus: boolean): void {
    outlineColumnSetCheckStatus(this, row, checkStatus);
  }

  setCollapsed(row: number, collapsed: boolean): void {
    outlineColumnSetCollapsed(this, row, collapsed);
  }

  refresh(): void {
    this._ensureLoaded();
    this._applyVisibility();
    this.sheet.invalidateLayout();
    return undefined;
  }

  // --- internals ---------------------------------------------------------------
  private _enabled(): boolean {
    return typeof this._options.columnIndex === 'number' && !Number.isNaN(this._options.columnIndex);
  }

  private _indent(row: number): number {
    return outlineColumnIndent(this, row);
  }

  /** The group rows of `row`: following deeper-indented rows up to (not incl.) the first row with an indent ≤ the row's. */
  private _group(row: number): number[] {
    return outlineColumnGroup(this, row);
  }

  private _parent(row: number): number | undefined {
    return outlineColumnParent(this, row);
  }

  /** Rows hidden by the current collapsed flags (group descendants union). */
  private _hiddenRows(): Set<number> {
    return outlineColumnHiddenRows(this);
  }

  private _applyVisibility(): void {
    outlineColumnApplyVisibility(this);
  }

  private _resize(array: boolean[], count: number, fill: boolean): boolean[] {
    while (array.length < count) array.push(fill);
    return array;
  }

  private _syncJSON(withData: boolean): void {
    outlineColumnSyncJSON(this, withData);
  }

  private _ensureLoaded(): void {
    outlineColumnEnsureLoaded(this);
  }
}

export type { IOutlineColumnOptions } from './outline-column-types.ts';
