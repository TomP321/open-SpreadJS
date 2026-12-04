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

/**
 * A DOM overlay anchored above worksheet cells, rather than a cell value.
 * Coordinates and dimensions use unzoomed sheet pixels; anchors use zero-based cell indices.
 * Change the content or placement through the accessors, then attach the object to sheet.floatingObjects.
 * @example
 * const overlay = new GC.Spread.Sheets.FloatingObjects.FloatingObject('badge', 20, 40, 120, 30);
 * overlay.content(document.createElement('span'));
 * sheet.floatingObjects.add(overlay);
 */
export class FloatingObject {
  /** Serialization discriminator: "0" for an ordinary floating object. */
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
  /** Left edge in unzoomed sheet pixels; setting it invalidates the cached cell anchors. */
  x(value?: number): unknown { return this.property('x', value); }
  /** Top edge in unzoomed sheet pixels; setting it invalidates the cached cell anchors. */
  y(value?: number): unknown { return this.property('y', value); }
  /** Width in unzoomed pixels; a finite negative value throws. */
  width(value?: number): unknown { return this.property('width', value); }
  /** Height in unzoomed pixels; a finite negative value throws. */
  height(value?: number): unknown { return this.property('height', value); }
  /** Allow pointer-driven movement; direct geometry setters remain available. */
  allowMove(value?: boolean): unknown { return this.property('allowMove', value); }
  /** Allow pointer-driven resize; direct geometry setters remain available. */
  allowResize(value?: boolean): unknown { return this.property('allowResize', value); }
  /** Alternative text used for the host accessibility label; defaults to an empty string. */
  alt(value?: string): unknown {
    if (value === undefined) return this.props.alt === undefined ? '' : this.props.alt;
    return this.property('alt', value);
  }
  /** Follow cell position changes; disabling this also disables dynamicSize. */
  dynamicMove(value?: boolean): unknown {
    if (value === undefined) return this.props.dynamicMove;
    // Disabling move also disables size-following (trial rule); enabling move does not re-enable it.
    if (value === false) this.props.dynamicSize = false;
    return this.property('dynamicMove', value);
  }
  /** Resize with the anchored cells. Enabling this has no effect while dynamicMove is false. */
  dynamicSize(value?: boolean): unknown {
    if (value === undefined) return this.props.dynamicSize;
    // A shape cannot stretch with the cells while it does not move with them (trial rule).
    if (value === true && this.props.dynamicMove !== true) return this;
    return this.property('dynamicSize', value);
  }
  /** Keep the overlay at the same viewport position while the sheet scrolls. */
  fixedPosition(value?: boolean): unknown { return this.property('fixedPosition', value); }
  /** Lock against pointer edits on a protected sheet; does not prevent programmatic setters. */
  isLocked(value?: boolean): unknown { return this.property('isLocked', value); }
  /** Set selection and emit FloatingObjectSelectionChanged only when the stored flag changes. */
  isSelected(value?: boolean): unknown {
    if (value === undefined) return this.props.isSelected;
    const previous = this.props.isSelected;
    this.property('isSelected', value);
    if (previous !== value) this._sheet?._emit(Events.FloatingObjectSelectionChanged, { sheet: this._sheet, floatingObject: this, selectionType: value ? 1 : 0 });
    return this;
  }
  isVisible(value?: boolean): unknown { return this.property('isVisible', value); }
  /** Get or replace the original HTML or SVG node; the node is moved into the overlay, not copied. */
  content(value?: HTMLElement | SVGElement): HTMLElement | SVGElement | undefined | this { if (value === undefined) return this.contentElement; this.contentElement = value; this.refreshContent(); return this; }
  /** Deep-clone the content into a detached node; returns an empty div when no content was set. */
  // cloneNode returns Node; retain the existing HTML return contract even for SVG artwork.
  cloneContent(): HTMLElement { return this.contentElement?.cloneNode(true) as HTMLElement ?? document.createElement('div'); }
  /** Returns the current outer DOM host, or an empty array until rendered or after disposal. */
  getHost(): HTMLElement[] { return this.element ? [this.element] : []; }
  /** Replace the host content with the stored node and schedule repaint. */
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
  /** Zero-based row of the top anchor; changing it recomputes the geometry. */
  startRow(value?: number): unknown { return this.anchorProperty('row', value); }
  /** Zero-based column of the left anchor. */
  startColumn(value?: number): unknown { return this.anchorProperty('col', value); }
  /** Vertical pixel offset from the start row origin. */
  startRowOffset(value?: number): unknown { return this.anchorProperty('dy', value); }
  /** Horizontal pixel offset from the start column origin. */
  startColumnOffset(value?: number): unknown { return this.anchorProperty('dx', value); }
  /** Zero-based row of the bottom anchor. */
  endRow(value?: number): unknown { return this.anchorProperty('endRow', value); }
  /** Zero-based column of the right anchor. */
  endColumn(value?: number): unknown { return this.anchorProperty('endCol', value); }
  /** Vertical pixel offset from the end row origin. */
  endRowOffset(value?: number): unknown { return this.anchorProperty('endDy', value); }
  /** Horizontal pixel offset from the end column origin. */
  endColumnOffset(value?: number): unknown { return this.anchorProperty('endDx', value); }
  _render(view: WorkbookRenderer, layer: HTMLElement, zIndex: number): void {
    if (!this.element) createFloatingHost(this, view);
    layoutFloatingHost(this, view, layer, zIndex);
    if (this instanceof Picture) this._paintImage(this.element!.querySelector<HTMLElement>('.opensheets-floating-content')!);
  }
  _dispose(): void { this.element?.remove(); this.element = undefined; }
  /** Stores anchors and content markup. @remarks DOM listeners and alternative text are not serialized. */
  toJSON(): JsonRecord {
    return floatingObjectToJSON(this);
  }
  /** Restore stored properties and anchors; markup restoration requires a browser document. */
  fromJSON(json: JsonRecord): void {
    floatingObjectFromJSON(this, json);
  }
}


// TASK 101: `typeName` is a declared data property: give the prototype a real
// lazy descriptor (shadowed by the instance field) instead of a fallback stub.
instanceProperties(FloatingObject, 'typeName');

/**
 * An image overlay backed by an HTML image element. Use sheet.pictures to manage its lifetime.
 * Unlike a cell picture or a PictureShape, this object exposes CSS-like border and stretch settings.
 */
export class Picture extends FloatingObject {
  override typeName = '1';  private image?: HTMLImageElement;
  constructor(name: string, src: string, x = 0, y = 0, width = 100, height = 100) { super(name, x, y, width, height); Object.assign(this.props, { src, backColor: undefined, borderColor: undefined, borderWidth: 1, borderStyle: 'none', borderRadius: -1, pictureStretch: 0 }); }
  src(value?: string): unknown { return this.property('src', value); }
  backColor(value?: string): unknown { return this.property('backColor', value); }
  borderColor(value?: string): unknown { return this.property('borderColor', value); }
  /** Border thickness in CSS pixels. */
  borderWidth(value?: number): unknown { return this.property('borderWidth', value); }
  borderStyle(value?: string): unknown { return this.property('borderStyle', value); }
  /** CSS border radius in pixels. */
  borderRadius(value?: number): unknown { return this.property('borderRadius', value); }
  /** Image layout code. @remarks Partial: 1 uses contain, 3 uses none, all other values use fill. */
  pictureStretch(value?: number): unknown { return this.property('pictureStretch', value); }
  /** Intrinsic image height in pixels, or zero before the bitmap loads. */
  getOriginalHeight(): number { return this.image?.naturalHeight ?? 0; }
  /** Intrinsic image width in pixels, or zero before the bitmap loads. */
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
