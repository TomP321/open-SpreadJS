import { FloatingObject } from './floating-objects.ts';
import { type AxisLayout } from '../structures.ts';
import { type JsonRecord } from '../serialization.ts';
import { type ShapeHyperlink } from './shape-style.ts';
import { type AnchorSide, type ShapeAnchor } from './shape-anchor-types.ts';
import {
  SHAPE_FORMULA_PATHS,
  type GeomKey,
  GEOM_KEYS,
} from './shape-formula-paths.ts';
import {
  shapeBaseSpan,
  shapeBasePosition,
  shapeBasePublish,
} from './shape-base-anchor-read.ts';
import { shapeBaseCaptureAnchors } from './shape-base-anchor-initialize.ts';
import {
  shapeBaseMoveStart,
  shapeBaseMoveEnd,
  shapeBaseRederiveEnd,
  shapeBaseSetStartPx,
} from './shape-base-anchor-move.ts';
import {
  shapeBaseReadGeom,
  shapeBaseWriteGeom,
  shapeBaseApplyNumber,
} from './shape-base-geometry.ts';
import {
  shapeBaseEvaluate,
  shapeBaseSetFormula,
} from './shape-base-formulas.ts';
import {
  shapeBaseBaseJSON,
  shapeBaseApplyBaseJSON,
} from './shape-base-json.ts';
import { shapeBaseToImageSrc } from './shape-base-snapshot.ts';

/**
 * Classe base per il posizionamento e il comportamento degli oggetti grafici, inclusi i gruppi.
 * La geometria usa pixel del foglio senza zoom; gli ancoraggi usano indici di riga/colonna a partire da 0 e offset in pixel.
 * Spostare un ancoraggio iniziale conserva le dimensioni; spostare un ancoraggio finale le modifica. Gli offset vengono memorizzati come ricevuti
 * ma limitati alla dimensione della cella nel calcolo dei pixel; le posizioni esterne vengono limitate ai confini del foglio.
 * I setter diretti conservano le dimensioni negative.
 * Le formule sono supportate solo per x, y, width e height.
 */
export class ShapeBase extends FloatingObject {
  // TASK 101: the trial declares these FloatingObject flags on `ShapeBase` too;
  // re-declared here so `ShapeBase.prototype` owns them, delegating to the base.
  override allowMove(value?: boolean): unknown {
    return super.allowMove(value);
  }
  override allowResize(value?: boolean): unknown {
    return super.allowResize(value);
  }
  override dynamicMove(value?: boolean): unknown {
    return super.dynamicMove(value);
  }
  override dynamicSize(value?: boolean): unknown {
    return super.dynamicSize(value);
  }
  override isLocked(value?: boolean): unknown {
    return super.isLocked(value);
  }
  override isSelected(value?: boolean): unknown {
    return super.isSelected(value);
  }
  override isVisible(value?: boolean): unknown {
    return super.isVisible(value);
  }
  /** Anchor exactly as the accessors report it (uncapped index and offset). */
  private anchor: ShapeAnchor = {
    row: -1,
    col: -1,
    rowOffset: 0,
    colOffset: 0,
    endRow: -1,
    endCol: -1,
    endRowOffset: 0,
    endColumnOffset: 0,
  };
  /** Size preserved while a start anchor moves; a size set directly (also a negative one) is kept. */
  private size = { width: 0, height: 0 };
  /** Base-class flags: alternative text, print/rotation/handle flags, hyperlink. */
  protected flags: JsonRecord = {};
  private formulas = new Map<string, string>();
  private formulaCache = new Map<string, { text: string; value: number }>();
  /** Read-back values that are not plain numbers (a `'50%'` width, a cleared formula). */
  private geometryText = new Map<string, string>();
  protected bound = false;

  /** `new ShapeBase()` builds an unattached handle, exactly like the trial. */
  constructor(
    name?: string,
    left?: number,
    top?: number,
    width?: number,
    height?: number,
  ) {
    super(name, left, top, width, height);
    if (name === undefined) {
      for (const key of GEOM_KEYS) delete this.props[key];
      this.bound = true;
    }
  }

  // ---------------------------------------------------------------- anchors ---
  private axis(kind: 'row' | 'column'): AxisLayout | undefined {
    const sheet = this._sheet;
    if (!sheet) return undefined;
    return kind === 'row' ? sheet._rowLayout() : sheet._columnLayout();
  }
  /** Pixel position of an anchor side: cell prefix plus the offset, capped at the cell size. */
  private static side(
    axis: AxisLayout | undefined,
    index: number,
    offset: number,
  ): number | undefined {
    if (!axis) return undefined;
    if (index >= axis.count) return axis.prefixSum(axis.count);
    const clamped = Math.max(0, index);
    return axis.prefixSum(clamped) + Math.min(offset, axis.getSize(clamped));
  }
  /** Maps a pixel position back onto an anchor side (clamped to the sheet extent). */
  private static locate(axis: AxisLayout | undefined, px: number): AnchorSide {
    if (!axis) return { index: -1, offset: px };
    const total = axis.prefixSum(axis.count);
    const value = Math.min(px, total);
    let index = axis.indexAtOffset(Math.max(0, value));
    if (index >= axis.count) index = Math.max(0, axis.count - 1);
    return { index, offset: value - axis.prefixSum(index) };
  }
  /** Derived size: the anchor span, except for a size that was set as a negative number. */
  private span(kind: 'width' | 'height'): number | undefined {
    return shapeBaseSpan(this, kind);
  }
  private position(kind: 'x' | 'y'): number | undefined {
    return shapeBasePosition(this, kind);
  }
  /** Publishes the anchor-derived geometry through the props and the renderer anchors. */
  private publish(): void {
    shapeBasePublish(this);
  }
  /** Captures the anchor from the construction box (called when the shape joins a sheet). */
  override _captureAnchors(): void {
    shapeBaseCaptureAnchors(this);
  }
  /** Anchor snapshot for the internal object layout (row/col plus dx/dy pixel offsets). */
  _anchorState(): ShapeAnchor {
    return { ...this.anchor };
  }

  /** Moves a start side and keeps the size, shifting the end anchor with it (trial rule). */
  private moveStart(
    kind: 'row' | 'column',
    index: number,
    offset: number,
  ): this {
    return shapeBaseMoveStart(this, kind, index, offset);
  }
  /** Moves an end side and re-reads the size from the new span (trial rule). */
  private moveEnd(kind: 'row' | 'column', index: number, offset: number): this {
    return shapeBaseMoveEnd(this, kind, index, offset);
  }
  /** Keeps the start anchor and re-derives the end anchor from the stored size. */
  private rederiveEnd(kind: 'row' | 'column'): void {
    shapeBaseRederiveEnd(this, kind);
  }
  /** Moves a start side to a pixel position (used by the `x`/`y` setters). */
  private setStartPx(kind: 'row' | 'column', px: number): void {
    shapeBaseSetStartPx(this, kind, px);
  }

  // ------------------------------------------------------- anchor accessors ---
  override startRow(value?: number): unknown {
    if (value === undefined) return this.anchor.row;
    return this.moveStart('row', Number(value), this.anchor.rowOffset);
  }
  override startColumn(value?: number): unknown {
    if (value === undefined) return this.anchor.col;
    return this.moveStart('column', Number(value), this.anchor.colOffset);
  }
  override startRowOffset(value?: number): unknown {
    if (value === undefined) return this.anchor.rowOffset;
    return this.moveStart('row', this.anchor.row, Number(value));
  }
  override startColumnOffset(value?: number): unknown {
    if (value === undefined) return this.anchor.colOffset;
    return this.moveStart('column', this.anchor.col, Number(value));
  }
  override endRow(value?: number): unknown {
    if (value === undefined) return this.anchor.endRow;
    return this.moveEnd('row', Number(value), this.anchor.endRowOffset);
  }
  override endColumn(value?: number): unknown {
    if (value === undefined) return this.anchor.endCol;
    return this.moveEnd('column', Number(value), this.anchor.endColumnOffset);
  }
  override endRowOffset(value?: number): unknown {
    if (value === undefined) return this.anchor.endRowOffset;
    return this.moveEnd('row', this.anchor.endRow, Number(value));
  }
  override endColumnOffset(value?: number): unknown {
    if (value === undefined) return this.anchor.endColumnOffset;
    return this.moveEnd('column', this.anchor.endCol, Number(value));
  }

  // ----------------------------------------------------- geometry + formula ---
  private readGeom(key: GeomKey): number | string | undefined {
    return shapeBaseReadGeom(this, key);
  }
  private writeGeom(key: GeomKey, value: number | string): this {
    return shapeBaseWriteGeom(this, key, value);
  }
  private applyNumber(key: GeomKey, numeric: number): void {
    shapeBaseApplyNumber(this, key, numeric);
  }
  /** Runs a shape formula through the workbook calc service (empty cells count as 0). */
  private evaluate(key: string, formula: string): number {
    return shapeBaseEvaluate(this, key, formula);
  }

  /** Legge la formula memorizzata con il nome del foglio, undefined per una proprietà nota senza formula o una stringa vuota per proprietà non supportate. */
  getFormula(path: string): string | undefined {
    const key = String(path);
    if (!SHAPE_FORMULA_PATHS.has(key)) return '';
    return this.formulas.get(key);
  }
  /** Associa una proprietà della geometria a una formula o a un testo numerico; il testo vuoto rimuove il binding, le proprietà sconosciute vengono ignorate. Restituisce void. */
  setFormula(path: string, formula: string): void {
    shapeBaseSetFormula(this, path, formula);
  }
  /** Reads the geometry through the anchor model (a formula-backed value refreshes first). */
  override x(value?: number | string): unknown {
    if (value === undefined) return this.readGeom('x');
    return this.writeGeom('x', value);
  }
  override y(value?: number | string): unknown {
    if (value === undefined) return this.readGeom('y');
    return this.writeGeom('y', value);
  }
  override width(value?: number | string): unknown {
    if (value === undefined) return this.readGeom('width');
    return this.writeGeom('width', value);
  }
  override height(value?: number | string): unknown {
    if (value === undefined) return this.readGeom('height');
    return this.writeGeom('height', value);
  }

  // -------------------------------------------------------------- behaviour ---
  /** Shape names: the trial rejects an empty name with its own message. */
  override name(value?: string): unknown {
    if (value !== undefined && !value) throw new Error('Empty name.');
    return super.name(value);
  }
  /** Alternative text; unset answers the empty string, `alt(null)` reads back `null`. */
  override alt(value?: string): unknown {
    if (value === undefined)
      return this.flags.alt === undefined ? '' : this.flags.alt;
    this.flags.alt = value;
    this._sheet?._view()?.schedule();
    return this;
  }
  /** Flag di stampa (default true). @remarks Parziale: viene memorizzato e serializzato, senza essere applicato dal rendering del core. */
  canPrint(value?: boolean): boolean | this {
    if (value === undefined) return this.flags.canPrint !== false;
    this.flags.canPrint = !!value;
    return this;
  }
  /** Rotation handle flag (default `true`). */
  allowRotate(value?: boolean): boolean | this {
    if (value === undefined) return this.flags.allowRotate !== false;
    this.flags.allowRotate = !!value;
    return this;
  }
  /** Flag delle maniglie di modifica (default true). @remarks Parziale: il core non lo usa per nascondere le maniglie di ridimensionamento. */
  showHandle(value?: boolean): boolean | this {
    if (value === undefined) return this.flags.showHandle !== false;
    this.flags.showHandle = !!value;
    return this;
  }
  /** Memorizza i metadati del link; il setter restituisce void, il getter restituisce null se non impostato. @remarks Il core non apre il link al clic. */
  hyperlink(value?: ShapeHyperlink | null): unknown {
    if (value === undefined) return this.flags.hyperlink ?? null;
    this.flags.hyperlink = value === undefined ? null : value;
    this._sheet?._view()?.schedule();
  }
  /** Serialisable copy of the base-class flags (used by the shape JSON and by groups). */
  protected baseJSON(): JsonRecord {
    return shapeBaseBaseJSON(this);
  }
  protected applyBaseJSON(json: JsonRecord): void {
    shapeBaseApplyBaseJSON(this, json);
  }

  // ------------------------------------------------------------- snapshot ----
  /**
   * Immagine PNG della forma disegnata su un canvas indipendente dal viewport.
   * Il PNG comprende il rettangolo della forma e il margine di disegno:
   * 200x100 -> 206x106, 120x60 -> 126x65. La forma viene disegnata
   * in un canvas (width+6) x (height+6) con un margine interno di 3 pixel per lato.
   * Vengono disegnate anche le forme nascoste. Restituisce una stringa vuota per dimensioni non valide, contesto canvas
   * non disponibile o errore di codifica dell'immagine. Richiede un documento del browser.
   */
  toImageSrc(): string {
    return shapeBaseToImageSrc(this);
  }
  /** Risolve la stessa immagine di toImageSrc; non attende il completamento del caricamento delle bitmap. */
  toImageSrcAsync(): Promise<string> {
    return Promise.resolve(this.toImageSrc());
  }
  /** Paints the handle into a caller-owned context; shapes override it, groups compose members. */
  protected paintTo(
    _context: CanvasRenderingContext2D,
    _width: number,
    _height: number,
  ): void {}
  /** Public door to the painting code (used by `GroupShape` snapshots and its own canvas render). */
  paintShapeTo(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): void {
    this.paintTo(context, width, height);
  }
}
