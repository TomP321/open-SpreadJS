import { type ShapeControl } from './shape-geometry.ts';
import { type Worksheet } from '../worksheet.ts';
import { type WorkbookRenderer } from '../rendering.ts';
import { type JsonRecord } from '../serialization.ts';
import { AutoShapeType, autoShapeTypeName } from './shape-type.ts';
import { type ShapeFill, type ShapeLine, ShapeStyle } from './shape-style.ts';
import { shapeDefaults } from './shape-defaults.ts';
import { ShapeBase } from './shape-base.ts';
import { attachRotationHandle } from './shape-rotation-handle.ts';
import { modelShapePaint, modelShapePaintTo, modelShapePaintText } from './shape-model-paint.ts';
import { modelShapePaintCameraChrome, modelShapeCameraRange } from './shape-model-camera.ts';
import { modelShapeFromShapeJSON } from './shape-model-json.ts';

/**
 * Internal shared base of the AutoShape-family handles (`Shape`, `CameraShape`, `PictureShape`,
 * `ConnectorShape` and `FormControlShape`): the shape model bag (fill/line/text/style keys), the
 * canvas artwork, the preset/form-control painting and the flat shape JSON. It carries every
 * accessor the trial answers on all of these shapes EXCEPT the text accessors — the official
 * d.ts declares `text()` only on `Shape` (probed 2026-11-20: trial `PictureShape`, `CameraShape`
 * and `ConnectorShape` instances answer no `text` member at all), so `text()`/`textColor()` live
 * on `Shape` and `FormControlShape` only.
 */
export class ModelShape extends ShapeBase {
  override typeName = '0';
  protected _shape: JsonRecord;
  private canvas?: HTMLCanvasElement;

  /**
   * `new Shape(worksheet, name, autoShapeTypeOrModel, left, top, width, height)` — the public
   * shapes API. The name-first form `new Shape(name, shapeType, left, top, width, height)` is
   * also accepted (it is what our worksheet JSON deserialisation and older call sites use).
   */
  constructor(...args: unknown[]) {
    const official = typeof args[0] !== 'string' && args[0] !== undefined;
    const sheet = official ? (args[0] as Worksheet) : undefined;
    const name = String(official ? args[1] : args[0] ?? 'rectangle');
    const model = (official ? args[2] : args[1]) as number | JsonRecord | undefined;
    const box = official ? args.slice(3, 7) : args.slice(2, 6);
    super(name, Number(box[0] ?? 0), Number(box[1] ?? 0), Number(box[2] ?? 100), Number(box[3] ?? 100));
    this._sheet = sheet;
    this._shape = { ...shapeDefaults, fill: { ...shapeDefaults.fill as object }, line: { ...shapeDefaults.line as object } };
    if (typeof model === 'object' && model) this.applyModel(model);
    else {
      this._shape.shapeType = Number(model ?? AutoShapeType.rectangle);
      // Trial values (probe f40sh6-style): a straight line preset carries no fill and the hairline.
      if (this._shape.shapeType === AutoShapeType.line) { this._shape.fill = { visible: false }; this._shape.line = { visible: true, color: '#41719c', width: 1, dash: 0 }; }
    }
  }

  /** Keys that only specific shape kinds use (connectors, picture format, ...). */
  protected extra: JsonRecord = {};

  /** Applies an `IShapeModel`-style object (the shape part of the worksheet JSON). */
  private applyModel(json: JsonRecord): void {
    for (const key of Object.keys(shapeDefaults)) if (json[key] !== undefined) this._shape[key] = json[key] as JsonRecord[string];
    if (json.x !== undefined) super.x(Number(json.x));
    if (json.y !== undefined) super.y(Number(json.y));
    if (json.width !== undefined) super.width(Number(json.width));
    if (json.height !== undefined) super.height(Number(json.height));
    if (json.arrowHeads) this._shape.arrowHeads = json.arrowHeads;
    if (json.adjustments) this._shape.adjustments = json.adjustments;
    this.applyBaseJSON(json);
  }

  protected prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this._shape[key];
    this._shape[key] = value as JsonRecord[string];
    this._sheet?._view()?.schedule();
    return this;
  }

  shapeType(value?: number): number | this {
    if (value === undefined) return Number(this._shape.shapeType);
    return this.prop('shapeType', value) as this;
  }
  /** Public accessor for the AutoShapeType (alias of `shapeType`). */
  type(value?: number): number | this { return this.shapeType(value); }
  /** Rotation in degrees; the trial answers the number on read and nothing on set. */
  rotate(value?: number | string): number | void {
    if (value === undefined) return Number(this._shape.rotation);
    const numeric = typeof value === 'string' ? Number(value.replace(/^=/, '')) : Number(value);
    this.rotation(numeric);
  }
  /** Preset adjustment values (corner radius, arrow depth, ...). */
  adjustments(arrayValue?: number[]): number[] | this {
    if (arrayValue === undefined) return (this._shape.adjustments as number[] | undefined) ?? [];
    return this.prop('adjustments', arrayValue.map(Number)) as this;
  }
  /** Fill/line/text style bag shared with the shape model. */
  style(value?: ShapeStyle | JsonRecord): ShapeStyle | this {
    if (value === undefined) return new ShapeStyle({ fill: this._shape.fill as ShapeFill, line: this._shape.line as ShapeLine });
    const source = value instanceof ShapeStyle ? (value.toJSON() as JsonRecord) : (value as JsonRecord);
    if (source.fill) this.fill(source.fill as Partial<ShapeFill>);
    if (source.line) this.line(source.line as Partial<ShapeLine>);
    if (source.textEffect) this.prop('textEffect', source.textEffect);
    if (source.textFrame) this.prop('textFrame', source.textFrame);
    return this;
  }
  /** Preset name for geometry/lookup. */
  preset(): string { return String(this._shape.presetName ?? autoShapeTypeName(Number(this._shape.shapeType))); }
  presetName(value?: string | null): string | null | this {
    if (value === undefined) return (this._shape.presetName as string | null) ?? null;
    return this.prop('presetName', value) as this;
  }
  groupId(value?: string | null): string | null | this {
    if (value === undefined) return (this._shape.groupId as string | null) ?? null;
    return this.prop('groupId', value) as this;
  }
  /** Connector arrow ends: {start, end}. */
  arrowHeads(): { start: boolean; end: boolean } { return this._shape.arrowHeads as { start: boolean; end: boolean } ?? { start: false, end: false }; }
  setArrowHeads(start: boolean, end: boolean): this { return this.prop('arrowHeads', { start, end }) as this; }
  fill(value?: Partial<ShapeFill>): ShapeFill | this {
    if (value === undefined) return this._shape.fill as ShapeFill;
    return this.prop('fill', { ...(this._shape.fill as ShapeFill), ...value }) as this;
  }
  line(value?: Partial<ShapeLine>): ShapeLine | this {
    if (value === undefined) return this._shape.line as ShapeLine;
    return this.prop('line', { ...(this._shape.line as ShapeLine), ...value }) as this;
  }
  rotation(value?: number): number | this {
    if (value === undefined) return Number(this._shape.rotation);
    return this.prop('rotation', ((Number(value) % 360) + 360) % 360) as this;
  }
  txBox(value?: boolean): boolean | this {
    if (value === undefined) return !!this._shape.txBox;
    return this.prop('txBox', !!value) as this;
  }
  lockText(value?: boolean): boolean | this {
    if (value === undefined) return !!this._shape.lockText;
    return this.prop('lockText', !!value) as this;
  }
  control(value?: ShapeControl | null): ShapeControl | null | this {
    if (value === undefined) return this._shape.control as ShapeControl | null;
    return this.prop('control', value) as this;
  }
  /** Camera shapes capture this reference live (e.g. `Sheet1!$A$1:$C$3`). */
  cellRange(value?: string): string | null | this {
    if (value === undefined) return this._shape.cellRange as string | null;
    return this.prop('cellRange', value) as this;
  }
  src(value?: string): string | null | this {
    if (value === undefined) return this._shape.src as string | null;
    return this.prop('src', value) as this;
  }
  isCamera(): boolean { return !!this._shape.cellRange; }
  isPicture(): boolean { return !!this._shape.src; }
  isFormControl(): boolean { return !!this._shape.control; }

  override _render(view: WorkbookRenderer, layer: HTMLElement, zIndex: number): void {
    super._render(view, layer, zIndex);
    const host = this.getHost()[0];
    if (!host) return;
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'opensheets-shape-canvas';
      this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      host.querySelector('.opensheets-floating-content')?.append(this.canvas);
    }
    this._paint(view);
    this._addRotationHandle(view, host);
  }

  /**
   * Trial rule (probe t81-movechain2, 2026-11-21): moving one grouped member through `x()`/`y()`
   * moves ONLY that member — siblings and the owning group's frame stay where they are (group-wide
   * moves go through the `GroupShape` handle, which shifts its members itself).
   */
  override x(value?: number | string): unknown {
    if (value === undefined) return super.x();
    super.x(value);
    this._sheet?._view()?.schedule(); // grouped members paint through the group composite canvas
    return this;
  }
  override y(value?: number | string): unknown {
    if (value === undefined) return super.y();
    super.y(value);
    this._sheet?._view()?.schedule();
    return this;
  }
  /** Moves the shape directly (used for group-wide shifts and paste offsets). */
  shift(dx: number, dy: number): void {
    if (!dx && !dy) return;
    super.x(Math.max(0, Number(super.x()) + dx));
    super.y(Math.max(0, Number(super.y()) + dy));
    this._sheet?._view()?.schedule();
  }

  private _paint(view: WorkbookRenderer): void {
    modelShapePaint(this, view);
  }

  /** Draws the shape artwork (preset, text, control, camera snapshot) into any context. */
  /** Draws the shape artwork (preset, text, control, camera snapshot) into any context. */
  protected override paintTo(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    modelShapePaintTo(this, ctx, w, h);
  }
  /** Paints the camera source snapshot (or the picture bitmap) inside the shape box. */
  private _paintCameraChrome(view: WorkbookRenderer | undefined, ctx: CanvasRenderingContext2D, w: number, h: number): void {
    modelShapePaintCameraChrome(this, view, ctx, w, h);
  }
  /** Screen rectangle of the camera source range inside the sheet canvas. */
  _cameraRange(view?: WorkbookRenderer): { sheet: Worksheet; x0: number; y0: number; x1: number; y1: number } | null {
    return modelShapeCameraRange(this, view);
  }
  static imageCache = new Map<string, HTMLImageElement>();

  /**
   * TASK 129: bounded LRU for the picture-shape decode cache. The key is the image
   * source (often a data URL), so repeatedly opening workbooks with pictures must not
   * keep every decoded bitmap alive; Map insertion order is the LRU order.
   */
  private static _maxCachedShapeImages = 64;
  /** @internal test hook: current number of cached shape images. */
  static _imageCacheSize(): number { return ModelShape.imageCache.size; }
  static _rememberImage(src: string, image: HTMLImageElement): void {
    ModelShape.imageCache.delete(src);
    ModelShape.imageCache.set(src, image);
    while (ModelShape.imageCache.size > ModelShape._maxCachedShapeImages) {
      const oldest = ModelShape.imageCache.keys().next();
      if (oldest.done) break;
      ModelShape.imageCache.delete(oldest.value);
    }
  }

  /** Text label drawn inside the shape from the model bag (the text ACCESSORS live on `Shape`). */
  private _paintText(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    modelShapePaintText(this, ctx, w, h);
  }

  private _addRotationHandle(view: WorkbookRenderer, host: HTMLElement): void {
    attachRotationHandle(host, () => Number(this.rotation()), (value) => { this.rotation(value); }, !!this.isSelected(), !!this.allowRotate());
    void view;
  }

  override toJSON(): JsonRecord {
    const result = super.toJSON();
    delete result.content;
    for (const key of Object.keys(shapeDefaults)) if (JSON.stringify(this._shape[key]) !== JSON.stringify(shapeDefaults[key])) result[key] = this._shape[key];
    delete result.groupId; // membership is serialized by the owning `GroupShape` entry (children)
    if (this._shape.arrowHeads) result.arrowHeads = this._shape.arrowHeads;
    Object.assign(result, this.baseJSON());
    return result;
  }
  fromShapeJSON(json: JsonRecord): void {
    modelShapeFromShapeJSON(this, json);
  }
}
