import { type Worksheet } from '../worksheet.ts';
import { type WorkbookRenderer } from '../rendering.ts';
import { type JsonRecord } from '../serialization.ts';
import { Events } from '../events.ts';
import { instanceProperties } from '../not-implemented.ts';
import { resolveColor } from '../colors.ts';
import { floatingObjectAnchors } from './floating-object-anchors.ts';
import { floatingObjectToJSON, floatingObjectFromJSON } from './floating-object-json.ts';
import { createFloatingHost } from './floating-object-host.ts';
import { layoutFloatingHost } from './floating-object-layout.ts';

export const defaults: JsonRecord = { isSelected: false, isLocked: true, dynamicMove: true, dynamicSize: true, allowMove: true, allowResize: true, isVisible: true, fixedPosition: false };

export class FloatingObject {
  typeName = '0';
  protected props: JsonRecord;
  _sheet?: Worksheet;
  protected element?: HTMLElement;
  private contentElement?: HTMLElement | SVGElement;
  private origin?: { row: number; col: number; dx: number; dy: number; endRow: number; endCol: number; endDx: number; endDy: number };
  constructor(name?: string, x = 0, y = 0, width = 100, height = 100) {
    if (name !== undefined && !name) throw new Error('Empty name.');
    this.props = { ...defaults, ...(name === undefined ? {} : { name }), x, y, width, height };
  }
  protected property(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    // TASK 139 (battery `g3.shape_resize_cmd`, official `width`/`height` NaN after a resize
    // dispatched without the documented `offsetWidth`/`offsetHeight`): the trial stores NaN
    // sizes instead of rejecting them; only finite negatives stay invalid.
    if (['x', 'y', 'width', 'height'].includes(key) && Number.isFinite(value) && Number(value) < 0) throw new RangeError(`Invalid floating object ${key}`);
    this.props[key] = value;
    if (['x', 'y', 'width', 'height'].includes(key)) this.origin = undefined;
    this._sheet?._view()?.schedule(); return this;
  }
  name(value?: string): unknown { if (value !== undefined && !value) throw new Error('Empty name.'); return this.property('name', value); }
  x(value?: number): unknown { return this.property('x', value); }
  y(value?: number): unknown { return this.property('y', value); }
  width(value?: number): unknown { return this.property('width', value); }
  height(value?: number): unknown { return this.property('height', value); }
  allowMove(value?: boolean): unknown { return this.property('allowMove', value); }
  allowResize(value?: boolean): unknown { return this.property('allowResize', value); }
  /** Alternative text; unset answers the empty string, exactly like the trial. */
  alt(value?: string): unknown {
    if (value === undefined) return this.props.alt === undefined ? '' : this.props.alt;
    return this.property('alt', value);
  }
  dynamicMove(value?: boolean): unknown {
    if (value === undefined) return this.props.dynamicMove;
    // Disabling move also disables size-following (trial rule); enabling move does not re-enable it.
    if (value === false) this.props.dynamicSize = false;
    return this.property('dynamicMove', value);
  }
  dynamicSize(value?: boolean): unknown {
    if (value === undefined) return this.props.dynamicSize;
    // A shape cannot stretch with the cells while it does not move with them (trial rule).
    if (value === true && this.props.dynamicMove !== true) return this;
    return this.property('dynamicSize', value);
  }
  fixedPosition(value?: boolean): unknown { return this.property('fixedPosition', value); }
  isLocked(value?: boolean): unknown { return this.property('isLocked', value); }
  isSelected(value?: boolean): unknown {
    if (value === undefined) return this.props.isSelected;
    const previous = this.props.isSelected;
    this.property('isSelected', value);
    if (previous !== value) this._sheet?._emit(Events.FloatingObjectSelectionChanged, { sheet: this._sheet, floatingObject: this, selectionType: value ? 1 : 0 });
    return this;
  }
  isVisible(value?: boolean): unknown { return this.property('isVisible', value); }
  /** The stored artwork: an HTML node or (for charts) an SVG node, mirroring the reference component. */
  content(value?: HTMLElement | SVGElement): HTMLElement | SVGElement | undefined | this { if (value === undefined) return this.contentElement; this.contentElement = value; this.refreshContent(); return this; }
  // cloneNode returns Node; retain the existing HTML return contract even for SVG artwork.
  cloneContent(): HTMLElement { return this.contentElement?.cloneNode(true) as HTMLElement ?? document.createElement('div'); }
  getHost(): HTMLElement[] { return this.element ? [this.element] : []; }
  refreshContent(): void { if (this.element) { this.element.querySelector('.opensheets-floating-content')?.replaceChildren(...(this.contentElement ? [this.contentElement] : [])); } this._sheet?._view()?.schedule(); }
  /** Captures the row/column anchors against the current layout (called when the object is added to a sheet so later row/column resizes move/resize it like the trial). */
  _captureAnchors(): void { if (this._sheet) this.anchors(); }
  /** Internal anchor snapshot (used by the slicer serialisation). */
  _anchors(): NonNullable<FloatingObject['origin']> { return this.anchors(); }
  _setAnchors(value: NonNullable<FloatingObject['origin']>): void { this.origin = value; }
  private anchors() {
    return floatingObjectAnchors(this);
  }
  private anchorProperty(key: keyof NonNullable<FloatingObject['origin']>, value?: number): unknown { const anchor = this.anchors(); if (value === undefined) return anchor[key]; anchor[key] = value; const rows = this._sheet?._rowLayout(), cols = this._sheet?._columnLayout(); this.props.x = (cols?.prefixSum(anchor.col) ?? anchor.col * 62) + anchor.dx; this.props.y = (rows?.prefixSum(anchor.row) ?? anchor.row * 20) + anchor.dy; this.props.width = (cols?.prefixSum(anchor.endCol) ?? anchor.endCol * 62) + anchor.endDx - Number(this.props.x); this.props.height = (rows?.prefixSum(anchor.endRow) ?? anchor.endRow * 20) + anchor.endDy - Number(this.props.y); this._sheet?._view()?.schedule(); return this; }
  startRow(value?: number): unknown { return this.anchorProperty('row', value); }
  startColumn(value?: number): unknown { return this.anchorProperty('col', value); }
  startRowOffset(value?: number): unknown { return this.anchorProperty('dy', value); }
  startColumnOffset(value?: number): unknown { return this.anchorProperty('dx', value); }
  endRow(value?: number): unknown { return this.anchorProperty('endRow', value); }
  endColumn(value?: number): unknown { return this.anchorProperty('endCol', value); }
  endRowOffset(value?: number): unknown { return this.anchorProperty('endDy', value); }
  endColumnOffset(value?: number): unknown { return this.anchorProperty('endDx', value); }
  _render(view: WorkbookRenderer, layer: HTMLElement, zIndex: number): void {
    if (!this.element) createFloatingHost(this, view);
    layoutFloatingHost(this, view, layer, zIndex);
    if (this instanceof Picture) this._paintImage(this.element!.querySelector<HTMLElement>('.opensheets-floating-content')!);
  }
  _dispose(): void { this.element?.remove(); this.element = undefined; }
  toJSON(): JsonRecord {
    return floatingObjectToJSON(this);
  }
  fromJSON(json: JsonRecord): void {
    floatingObjectFromJSON(this, json);
  }
}


// TASK 101: `typeName` is a declared data property: give the prototype a real
// lazy descriptor (shadowed by the instance field) instead of a fallback stub.
instanceProperties(FloatingObject, 'typeName');

export class Picture extends FloatingObject {
  override typeName = '1';  private image?: HTMLImageElement;
  constructor(name: string, src: string, x = 0, y = 0, width = 100, height = 100) { super(name, x, y, width, height); Object.assign(this.props, { src, backColor: undefined, borderColor: undefined, borderWidth: 1, borderStyle: 'none', borderRadius: -1, pictureStretch: 0 }); }
  src(value?: string): unknown { return this.property('src', value); }
  backColor(value?: string): unknown { return this.property('backColor', value); }
  borderColor(value?: string): unknown { return this.property('borderColor', value); }
  borderWidth(value?: number): unknown { return this.property('borderWidth', value); }
  borderStyle(value?: string): unknown { return this.property('borderStyle', value); }
  borderRadius(value?: number): unknown { return this.property('borderRadius', value); }
  pictureStretch(value?: number): unknown { return this.property('pictureStretch', value); }
  getOriginalHeight(): number { return this.image?.naturalHeight ?? 0; }
  getOriginalWidth(): number { return this.image?.naturalWidth ?? 0; }
  _paintImage(host: HTMLElement): void { if (!this.image) { this.image = document.createElement('img'); host.append(this.image); } if (this.image.getAttribute('src') !== this.src()) this.image.src = String(this.src()); const style = this.image.style;
    let objectFit: 'contain' | 'none' | 'fill';
    if (this.pictureStretch() === 1) objectFit = 'contain';
    else objectFit = this.pictureStretch() === 3 ? 'none' : 'fill';
    Object.assign(style, { width: '100%', height: '100%', objectFit, boxSizing: 'border-box', border: `${this.borderWidth()}px ${this.borderStyle()} ${resolveColor(String(this.borderColor() ?? 'transparent'))}`, borderRadius: `${this.borderRadius()}px`, background: resolveColor(String(this.backColor() ?? 'transparent')) }); this.image.draggable = false; }
  override toJSON(): JsonRecord {
    const result = super.toJSON(); delete result.content; result.src = this.src();
    result.isTakeOriginalSize = false; result.originalHeight = this.image?.naturalHeight || null; result.originalWidth = this.image?.naturalWidth || null;
    const pictureDefaults: JsonRecord = { borderWidth: 1, borderStyle: 'none', borderRadius: -1, pictureStretch: 0 };
    for (const key of ['backColor', 'borderColor', 'borderWidth', 'borderStyle', 'borderRadius', 'pictureStretch']) if (this.props[key] !== undefined && this.props[key] !== pictureDefaults[key]) result[key] = this.props[key];
    return result;
  }
}
