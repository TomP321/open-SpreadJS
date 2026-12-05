import type { Workbook } from '../workbook.ts';
import { touchContextFor, type TouchContext } from './context.ts';
import type { TouchToolStripItem } from './item.ts';
import { isSeparator, type TouchToolStripEntry } from './entry.ts';
import { defaultItems } from './default-items.ts';
import { createStripDom, positionStrip } from './strip-dom.ts';
import { paintState, paintStrip } from './paint.ts';

// Trial-observed defaults (probes `touch:strip0`, `touch:workbook-strip`, `touch:item`).
const DEFAULT_ITEM_HEIGHT: number | null = null;
const DEFAULT_ITEM_WIDTH = 60;
const DEFAULT_IMAGE_AREA_HEIGHT = 32;
const DEFAULT_SEPARATOR_HEIGHT = 45;

/** Popup dei comandi touch associato a un workbook. I workbook con host espongono la barra predefinita come workbook.touchToolStrip. */
export class TouchToolStrip {
  private _items: TouchToolStripEntry[] = [];
  private _itemHeight: number | null = DEFAULT_ITEM_HEIGHT;
  private _itemWidth = DEFAULT_ITEM_WIDTH;
  private _imageAreaHeight = DEFAULT_IMAGE_AREA_HEIGHT;
  private _separatorHeight = DEFAULT_SEPARATOR_HEIGHT;
  private _host: HTMLElement;
  private _workbook: Workbook;
  private _context: TouchContext;
  private _wrapper: HTMLElement;
  private _table: HTMLTableElement;
  private _open = false;

  constructor(workbook: Workbook, host: HTMLElement) {
    this._workbook = workbook;
    this._host = host;
    this._context = touchContextFor(workbook);
    const stripIndex = this._context.strips++;
    const popup = this._context.popups++;
    const { wrapper, table } = createStripDom(this._workbook, host, popup);
    this._wrapper = wrapper;
    this._table = table;
    this._items = defaultItems(this._workbook, this._context, stripIndex);
    // The trial does not paint a standalone strip until it is opened or touched
    // (probes `touch5:gate-count`: no gate calls before open; `touchui:tap`:
    // empty DOM on a fresh workbook).
  }

  /** Aggiunge in fondo una voce o un separatore e ridisegna il popup se aperto; i separatori senza nome ricevono un nome nell'ambito del workbook. */
  add(item: TouchToolStripEntry): void {
    if (isSeparator(item) && item._name === null) {
      item._name = `separator${this._context.separators++}`;
    }
    this._items.push(item);
    if (this._open) this._paint();
  }

  /** Rimuove tutte le voci, compresi i comandi integrati. */
  clear(): void {
    this._items = [];
    if (this._open) this._paint();
  }

  getItem(name: string): TouchToolStripEntry | undefined {
    return this._items.find((item) => item.name() === name);
  }

  /** Trial returns `null` for an empty strip (probes `touch:defaults`, `touch4:id`). */
  getItems(): TouchToolStripEntry[] | null {
    return this._items.length ? this._items.slice() : null;
  }

  /** Rimuove la prima voce con il nome indicato; restituisce null se assente, oppure la voce rimossa (che può essere un separatore). */
  remove(name: string): TouchToolStripItem | null {
    const index = this._items.findIndex((item) => item.name() === name);
    if (index < 0) return null;
    const [item] = this._items.splice(index, 1);
    if (this._open) this._paint();
    // Compatibility signature returns an item even when the removed entry is a separator.
    return item as TouchToolStripItem;
  }

  /** Legge o imposta l'altezza dell'area dell'immagine in pixel CSS, applicata al disegno successivo. */
  imageAreaHeight(height?: number): number | TouchToolStrip {
    if (height === undefined) return this._imageAreaHeight;
    this._imageAreaHeight = height;
    return this;
  }

  /** Legge o memorizza l'altezza della voce in pixel CSS (inizialmente null); il rendering attuale non usa questa impostazione. */
  itemHeight(height?: number): number | TouchToolStrip | null {
    if (height === undefined) return this._itemHeight;
    this._itemHeight = height;
    return this;
  }

  /** Legge o imposta la larghezza del pulsante e dell'immagine in pixel CSS, applicata al disegno successivo. */
  itemWidth(width?: number): number | TouchToolStrip {
    if (width === undefined) return this._itemWidth;
    this._itemWidth = width;
    return this;
  }

  /** Legge o imposta l'altezza della linea di separazione in pixel CSS, applicata al disegno successivo. */
  separatorHeight(height?: number): number | TouchToolStrip {
    if (height === undefined) return this._separatorHeight;
    this._separatorHeight = height;
    return this;
  }

  /**
   * Opens the strip. Trial geometry (probes `touch4:geom`, `touch5:pos`): the
   * wrapper docks at the document's left edge (the `x` argument does not move
   * it), the top is `host top + y`, clamped so the strip stays inside the
   * viewport bottom; negative `y` is not clamped.
   */
  open(x: number, y: number): void {
    this._open = true;
    this._paint();
    positionStrip(this._wrapper, this._host, x, y);
  }

  /** Nasconde il popup senza eliminare le sue voci. */
  close(): void {
    this._open = false;
    this._wrapper.style.display = 'none';
  }

  /** @internal */
  _isOpen(): boolean {
    return this._open;
  }

  /** @internal Paint the strip without showing it (trial paints the workbook strip when a touch happens; probe `touchreal`). */
  _paintOnTouch(): void {
    this._paint();
  }

  /** @internal Detach the strip DOM (workbook destroy). */
  _detach(): void {
    this._wrapper.remove();
  }

  private _paint(): void {
    paintStrip.call(paintState(this));
  }
}
