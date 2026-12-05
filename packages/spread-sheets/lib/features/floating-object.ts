import { type Worksheet } from '../worksheet.ts';
import { type WorkbookRenderer } from '../rendering.ts';
import { type JsonRecord } from '../serialization.ts';
import { Events } from '../events.ts';
import { instanceProperties } from '../not-implemented.ts';
import { resolveColor } from '../colors.ts';
import { floatingObjectAnchors } from './floating-object-anchors.ts';
import {
  floatingObjectToJSON,
  floatingObjectFromJSON,
} from './floating-object-json.ts';
import { createFloatingHost } from './floating-object-host.ts';
import { layoutFloatingHost } from './floating-object-layout.ts';

export const defaults: JsonRecord = {
  isSelected: false,
  isLocked: true,
  dynamicMove: true,
  dynamicSize: true,
  allowMove: true,
  allowResize: true,
  isVisible: true,
  fixedPosition: false,
};

/**
 * Elemento DOM ancorato sopra le celle del foglio, non un valore di cella.
 * Coordinate e dimensioni sono in pixel del foglio senza zoom; gli ancoraggi usano indici di cella a partire da 0.
 * Modifica contenuto o posizione tramite gli accessor, poi collega l'oggetto a sheet.floatingObjects.
 * @example
 * const overlay = new GC.Spread.Sheets.FloatingObjects.FloatingObject('badge', 20, 40, 120, 30);
 * overlay.content(document.createElement('span'));
 * sheet.floatingObjects.add(overlay);
 */
export class FloatingObject {
  /** Discriminante di serializzazione: "0" per un oggetto flottante ordinario. */
  typeName = '0';
  protected props: JsonRecord;
  _sheet?: Worksheet;
  protected element?: HTMLElement;
  private contentElement?: HTMLElement | SVGElement;
  private origin?: {
    row: number;
    col: number;
    dx: number;
    dy: number;
    endRow: number;
    endCol: number;
    endDx: number;
    endDy: number;
  };
  constructor(name?: string, x = 0, y = 0, width = 100, height = 100) {
    if (name !== undefined && !name) throw new Error('Empty name.');
    this.props = {
      ...defaults,
      ...(name === undefined ? {} : { name }),
      x,
      y,
      width,
      height,
    };
  }
  protected property(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    // TASK 139 (battery `g3.shape_resize_cmd`, official `width`/`height` NaN after a resize
    // dispatched without the documented `offsetWidth`/`offsetHeight`): the trial stores NaN
    // sizes instead of rejecting them; only finite negatives stay invalid.
    if (
      ['x', 'y', 'width', 'height'].includes(key) &&
      Number.isFinite(value) &&
      Number(value) < 0
    )
      throw new RangeError(`Invalid floating object ${key}`);
    this.props[key] = value;
    if (['x', 'y', 'width', 'height'].includes(key)) this.origin = undefined;
    this._sheet?._view()?.schedule();
    return this;
  }
  name(value?: string): unknown {
    if (value !== undefined && !value) throw new Error('Empty name.');
    return this.property('name', value);
  }
  /** Bordo sinistro in pixel del foglio senza zoom; impostarlo invalida gli ancoraggi di cella in cache. */
  x(value?: number): unknown {
    return this.property('x', value);
  }
  /** Bordo superiore in pixel del foglio senza zoom; impostarlo invalida gli ancoraggi di cella in cache. */
  y(value?: number): unknown {
    return this.property('y', value);
  }
  /** Larghezza in pixel senza zoom; un valore finito negativo fa lanciare un errore. */
  width(value?: number): unknown {
    return this.property('width', value);
  }
  /** Altezza in pixel senza zoom; un valore finito negativo fa lanciare un errore. */
  height(value?: number): unknown {
    return this.property('height', value);
  }
  /** Consente lo spostamento tramite puntatore; i setter diretti della geometria restano disponibili. */
  allowMove(value?: boolean): unknown {
    return this.property('allowMove', value);
  }
  /** Consente il ridimensionamento tramite puntatore; i setter diretti della geometria restano disponibili. */
  allowResize(value?: boolean): unknown {
    return this.property('allowResize', value);
  }
  /** Testo alternativo usato come etichetta di accessibilità del contenitore; il default è una stringa vuota. */
  alt(value?: string): unknown {
    if (value === undefined)
      return this.props.alt === undefined ? '' : this.props.alt;
    return this.property('alt', value);
  }
  /** Segue le variazioni di posizione delle celle; disabilitarlo disabilita anche dynamicSize. */
  dynamicMove(value?: boolean): unknown {
    if (value === undefined) return this.props.dynamicMove;
    // Disabling move also disables size-following (trial rule); enabling move does not re-enable it.
    if (value === false) this.props.dynamicSize = false;
    return this.property('dynamicMove', value);
  }
  /** Si ridimensiona con le celle di ancoraggio. Abilitarlo non ha effetto quando dynamicMove è false. */
  dynamicSize(value?: boolean): unknown {
    if (value === undefined) return this.props.dynamicSize;
    // A shape cannot stretch with the cells while it does not move with them (trial rule).
    if (value === true && this.props.dynamicMove !== true) return this;
    return this.property('dynamicSize', value);
  }
  /** Mantiene l'elemento sovrapposto nella stessa posizione del viewport durante lo scorrimento del foglio. */
  fixedPosition(value?: boolean): unknown {
    return this.property('fixedPosition', value);
  }
  /** Blocca le modifiche tramite puntatore su un foglio protetto; non impedisce i setter programmatici. */
  isLocked(value?: boolean): unknown {
    return this.property('isLocked', value);
  }
  /** Imposta la selezione ed emette FloatingObjectSelectionChanged solo quando il flag memorizzato cambia. */
  isSelected(value?: boolean): unknown {
    if (value === undefined) return this.props.isSelected;
    const previous = this.props.isSelected;
    this.property('isSelected', value);
    if (previous !== value)
      this._sheet?._emit(Events.FloatingObjectSelectionChanged, {
        sheet: this._sheet,
        floatingObject: this,
        selectionType: value ? 1 : 0,
      });
    return this;
  }
  isVisible(value?: boolean): unknown {
    return this.property('isVisible', value);
  }
  /** Legge o sostituisce il nodo HTML o SVG originale; il nodo viene spostato nell'elemento sovrapposto, non copiato. */
  content(
    value?: HTMLElement | SVGElement,
  ): HTMLElement | SVGElement | undefined | this {
    if (value === undefined) return this.contentElement;
    this.contentElement = value;
    this.refreshContent();
    return this;
  }
  /** Crea una copia profonda del contenuto in un nodo scollegato dal DOM; restituisce un div vuoto se non è stato impostato alcun contenuto. */
  // cloneNode returns Node; retain the existing HTML return contract even for SVG artwork.
  cloneContent(): HTMLElement {
    return (
      (this.contentElement?.cloneNode(true) as HTMLElement) ??
      document.createElement('div')
    );
  }
  /** Restituisce il contenitore DOM esterno corrente, o un array vuoto prima del rendering o dopo la rimozione. */
  getHost(): HTMLElement[] {
    return this.element ? [this.element] : [];
  }
  /** Sostituisce il contenuto del contenitore con il nodo memorizzato e pianifica il ridisegno. */
  refreshContent(): void {
    if (this.element) {
      this.element
        .querySelector('.sheetsmith-floating-content')
        ?.replaceChildren(
          ...(this.contentElement ? [this.contentElement] : []),
        );
    }
    this._sheet?._view()?.schedule();
  }
  /** Captures the row/column anchors against the current layout (called when the object is added to a sheet so later row/column resizes move/resize it like the trial). */
  _captureAnchors(): void {
    if (this._sheet) this.anchors();
  }
  /** Internal anchor snapshot (used by the slicer serialisation). */
  _anchors(): NonNullable<FloatingObject['origin']> {
    return this.anchors();
  }
  _setAnchors(value: NonNullable<FloatingObject['origin']>): void {
    this.origin = value;
  }
  private anchors() {
    return floatingObjectAnchors(this);
  }
  private anchorProperty(
    key: keyof NonNullable<FloatingObject['origin']>,
    value?: number,
  ): unknown {
    const anchor = this.anchors();
    if (value === undefined) return anchor[key];
    anchor[key] = value;
    const rows = this._sheet?._rowLayout(),
      cols = this._sheet?._columnLayout();
    this.props.x = (cols?.prefixSum(anchor.col) ?? anchor.col * 62) + anchor.dx;
    this.props.y = (rows?.prefixSum(anchor.row) ?? anchor.row * 20) + anchor.dy;
    this.props.width =
      (cols?.prefixSum(anchor.endCol) ?? anchor.endCol * 62) +
      anchor.endDx -
      Number(this.props.x);
    this.props.height =
      (rows?.prefixSum(anchor.endRow) ?? anchor.endRow * 20) +
      anchor.endDy -
      Number(this.props.y);
    this._sheet?._view()?.schedule();
    return this;
  }
  /** Riga dell'ancoraggio superiore a partire da 0; modificarla ricalcola la geometria. */
  startRow(value?: number): unknown {
    return this.anchorProperty('row', value);
  }
  /** Colonna dell'ancoraggio sinistro a partire da 0. */
  startColumn(value?: number): unknown {
    return this.anchorProperty('col', value);
  }
  /** Offset verticale in pixel dall'origine della riga iniziale. */
  startRowOffset(value?: number): unknown {
    return this.anchorProperty('dy', value);
  }
  /** Offset orizzontale in pixel dall'origine della colonna iniziale. */
  startColumnOffset(value?: number): unknown {
    return this.anchorProperty('dx', value);
  }
  /** Riga dell'ancoraggio inferiore a partire da 0. */
  endRow(value?: number): unknown {
    return this.anchorProperty('endRow', value);
  }
  /** Colonna dell'ancoraggio destro a partire da 0. */
  endColumn(value?: number): unknown {
    return this.anchorProperty('endCol', value);
  }
  /** Offset verticale in pixel dall'origine della riga finale. */
  endRowOffset(value?: number): unknown {
    return this.anchorProperty('endDy', value);
  }
  /** Offset orizzontale in pixel dall'origine della colonna finale. */
  endColumnOffset(value?: number): unknown {
    return this.anchorProperty('endDx', value);
  }
  _render(view: WorkbookRenderer, layer: HTMLElement, zIndex: number): void {
    if (!this.element) createFloatingHost(this, view);
    layoutFloatingHost(this, view, layer, zIndex);
    if (this instanceof Picture)
      this._paintImage(
        this.element!.querySelector<HTMLElement>(
          '.sheetsmith-floating-content',
        )!,
      );
  }
  _dispose(): void {
    this.element?.remove();
    this.element = undefined;
  }
  /** Memorizza ancoraggi e markup del contenuto. @remarks I listener DOM e il testo alternativo non vengono serializzati. */
  toJSON(): JsonRecord {
    return floatingObjectToJSON(this);
  }
  /** Ripristina proprietà e ancoraggi memorizzati; per ripristinare il markup serve un documento del browser. */
  fromJSON(json: JsonRecord): void {
    floatingObjectFromJSON(this, json);
  }
}

// TASK 101: `typeName` is a declared data property: give the prototype a real
// lazy descriptor (shadowed by the instance field) instead of a fallback stub.
instanceProperties(FloatingObject, 'typeName');

/**
 * Immagine sovrapposta basata su un elemento HTML image. Usa sheet.pictures per gestirne il ciclo di vita.
 * A differenza di un'immagine nella cella o di PictureShape, espone impostazioni di bordo e ridimensionamento simili al CSS.
 */
export class Picture extends FloatingObject {
  override typeName = '1';
  private image?: HTMLImageElement;
  constructor(
    name: string,
    src: string,
    x = 0,
    y = 0,
    width = 100,
    height = 100,
  ) {
    super(name, x, y, width, height);
    Object.assign(this.props, {
      src,
      backColor: undefined,
      borderColor: undefined,
      borderWidth: 1,
      borderStyle: 'none',
      borderRadius: -1,
      pictureStretch: 0,
    });
  }
  src(value?: string): unknown {
    return this.property('src', value);
  }
  backColor(value?: string): unknown {
    return this.property('backColor', value);
  }
  borderColor(value?: string): unknown {
    return this.property('borderColor', value);
  }
  /** Spessore del bordo in pixel CSS. */
  borderWidth(value?: number): unknown {
    return this.property('borderWidth', value);
  }
  borderStyle(value?: string): unknown {
    return this.property('borderStyle', value);
  }
  /** Raggio del bordo CSS in pixel. */
  borderRadius(value?: number): unknown {
    return this.property('borderRadius', value);
  }
  /** Codice di layout dell'immagine. @remarks Parziale: 1 usa contain, 3 usa none, tutti gli altri valori usano fill. */
  pictureStretch(value?: number): unknown {
    return this.property('pictureStretch', value);
  }
  /** Altezza intrinseca dell'immagine in pixel, o zero prima che la bitmap venga caricata. */
  getOriginalHeight(): number {
    return this.image?.naturalHeight ?? 0;
  }
  /** Larghezza intrinseca dell'immagine in pixel, o zero prima che la bitmap venga caricata. */
  getOriginalWidth(): number {
    return this.image?.naturalWidth ?? 0;
  }
  _paintImage(host: HTMLElement): void {
    if (!this.image) {
      this.image = document.createElement('img');
      host.append(this.image);
    }
    if (this.image.getAttribute('src') !== this.src())
      this.image.src = String(this.src());
    const style = this.image.style;
    let objectFit: 'contain' | 'none' | 'fill';
    if (this.pictureStretch() === 1) objectFit = 'contain';
    else objectFit = this.pictureStretch() === 3 ? 'none' : 'fill';
    Object.assign(style, {
      width: '100%',
      height: '100%',
      objectFit,
      boxSizing: 'border-box',
      border: `${this.borderWidth()}px ${this.borderStyle()} ${resolveColor(String(this.borderColor() ?? 'transparent'))}`,
      borderRadius: `${this.borderRadius()}px`,
      background: resolveColor(String(this.backColor() ?? 'transparent')),
    });
    this.image.draggable = false;
  }
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    delete result.content;
    result.src = this.src();
    result.isTakeOriginalSize = false;
    result.originalHeight = this.image?.naturalHeight || null;
    result.originalWidth = this.image?.naturalWidth || null;
    const pictureDefaults: JsonRecord = {
      borderWidth: 1,
      borderStyle: 'none',
      borderRadius: -1,
      pictureStretch: 0,
    };
    for (const key of [
      'backColor',
      'borderColor',
      'borderWidth',
      'borderStyle',
      'borderRadius',
      'pictureStretch',
    ])
      if (
        this.props[key] !== undefined &&
        this.props[key] !== pictureDefaults[key]
      )
        result[key] = this.props[key];
    return result;
  }
}
