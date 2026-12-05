import { type Worksheet } from '../worksheet.ts';
import { type IOutlineColumnOptions } from './outline-column-types.ts';
import { outlineColumnSetCheckStatus } from './outline-column-check.ts';
import {
  outlineColumnSetCollapsed,
  outlineColumnHiddenRows,
  outlineColumnApplyVisibility,
} from './outline-column-visibility.ts';
import {
  outlineColumnIndent,
  outlineColumnGroup,
  outlineColumnParent,
} from './outline-column-hierarchy.ts';
import {
  outlineColumnSyncJSON,
  outlineColumnEnsureLoaded,
} from './outline-column-json.ts';

/**
 * Helper del foglio per la gerarchia delle righe, ricavata dal textIndent delle celle di
 * una colonna scelta, con stato delle checkbox a cascata e discendenti comprimibili.
 * @remarks Parziale: le opzioni conservano le impostazioni di indicatori e immagini, ma il loro disegno specifico per la colonna di struttura non è implementato.
 * @example
 * sheet.outlineColumn.options({ columnIndex: 0, showCheckBox: true });
 * sheet.outlineColumn.setCheckStatus(1, true);
 */
export class OutlineColumn {
  private _options: IOutlineColumnOptions = {};
  private _checked: boolean[] | null = null;
  private _collapsed: boolean[] = [];
  private _loaded = false;

  constructor(private sheet: Worksheet) {}

  /** Legge una copia superficiale delle opzioni o le sostituisce interamente; columnIndex parte da 0. */
  options(): IOutlineColumnOptions;
  options(outlineColumnOptions: IOutlineColumnOptions): this;
  options(
    outlineColumnOptions?: IOutlineColumnOptions,
  ): IOutlineColumnOptions | this {
    this._ensureLoaded();
    if (outlineColumnOptions === undefined) return { ...this._options };
    this._options = { ...outlineColumnOptions };
    if (outlineColumnOptions.showCheckBox && this._checked === null)
      this._checked = this._resize([], this.sheet.getRowCount(), false);
    this._syncJSON(false);
    return this;
  }

  /** Restituisce lo stato di una riga (indice a partire da 0) o una copia di tutti gli stati; null indica checkbox non inizializzate. */
  getCheckStatus(row?: number): unknown {
    this._ensureLoaded();
    const count = this.sheet.getRowCount();
    if (this._checked === null)
      return row === undefined ? new Array(count).fill(null) : null;
    this._resize(this._checked, count, false);
    return row === undefined
      ? [...this._checked]
      : (this._checked[row] ?? false);
  }

  /** Restituisce lo stato di compressione di una riga o una copia degli stati di tutte le righe; questi stati non vengono serializzati. */
  getCollapsed(row?: number): unknown {
    this._ensureLoaded();
    const count = this.sheet.getRowCount();
    this._resize(this._collapsed, count, false);
    return row === undefined
      ? [...this._collapsed]
      : (this._collapsed[row] ?? false);
  }

  /** Seleziona o deseleziona una riga e i discendenti; la deselezione azzera anche gli stati degli antenati. Emette OutlineColumnCheckStatusChanged una sola volta. Non fa nulla prima di inizializzare le checkbox o senza una colonna. */
  setCheckStatus(row: number, checkStatus: boolean): void {
    outlineColumnSetCheckStatus(this, row, checkStatus);
  }

  /** Cambia la visibilità dei discendenti; la compressione imposta anche lo stato dei gruppi annidati lungo la catena dei primi figli. Non fa nulla senza una colonna configurata. */
  setCollapsed(row: number, collapsed: boolean): void {
    outlineColumnSetCollapsed(this, row, collapsed);
  }

  /** Riapplica la visibilità dei discendenti in base al rientro corrente e invalida il layout. */
  refresh(): void {
    this._ensureLoaded();
    this._applyVisibility();
    this.sheet.invalidateLayout();
    return undefined;
  }

  // --- internals ---------------------------------------------------------------
  private _enabled(): boolean {
    return (
      typeof this._options.columnIndex === 'number' &&
      !Number.isNaN(this._options.columnIndex)
    );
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
