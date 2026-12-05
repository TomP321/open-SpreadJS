import type { Hyperlink, Worksheet } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/* ------------------------------------------------------ shape internals --- */

/** Fill record returned by the shape `fill()` getter (our core's `ShapeStyle`). */
export interface ShapeFillRecord {
  visible?: boolean;
  color?: string;
  transparency?: number;
}
/** Line record returned by the shape `line()` getter. */
export interface ShapeLineRecord {
  visible?: boolean;
  color?: string;
  width?: number;
  dash?: number;
}

/**
 * Floating shape as our core implements it: the contract's `Shape` lacks the
 * paint/geometry accessors the Insert galleries and the Format Shape panel call
 * (fill/line/rotation/presetName/control/…), so the designer types shapes
 * through this view of the same runtime object. `fill`/`line` are overloaded
 * getter/setter pairs: the get form returns the plain paint record, the set
 * form takes one and returns the shape (chaining).
 */
export interface DesignerShape {
  name(): string;
  isSelected(value?: boolean): unknown;
  /** Shape visibility (the Selection pane eye toggle; the contract Shape inherits it from FloatingObject). */
  isVisible(value?: boolean): unknown;
  /**
   * Floating-object resize permission (core stores the value verbatim). The trial's Paste Linked
   * Picture shape serializes the numeric `0` — not `false` — and answers `allowResize()` the same
   * way, so the designer writes the trial's own value through this view (TASK 77 probe).
   */
  allowResize(value?: number | boolean): unknown;
  /** Floating-object kind tag ('0' shape, '1' picture, …). */
  typeName?: string;
  x(value?: number | string): unknown;
  y(value?: number | string): unknown;
  width(value?: number | string): unknown;
  height(value?: number | string): unknown;
  rotation(value?: number): unknown;
  fill(): ShapeFillRecord;
  fill(value: unknown): this;
  line(): ShapeLineRecord;
  line(value: unknown): this;
  text(value?: string): unknown;
  hyperlink(value?: Hyperlink | null): unknown;
  control(value?: unknown): unknown;
  presetName(value?: string): unknown;
  setArrowHeads(start: boolean, end: boolean): unknown;
  shapeType(value?: number): unknown;
  groupId(value?: string | null): unknown;
  lockText(value?: boolean): unknown;
  getHost(): HTMLElement[];
  toJSON(): Record<string, unknown>;
  fromJSON(data: unknown): unknown;
  fromShapeJSON?(data: unknown): void;
}

/** `sheet.shapes` as our core implements it (`add()` takes a Shape instance; uniqueName/nextName exist). */
export interface ShapeCollectionInternals {
  add(shape: DesignerShape): unknown;
  all(): DesignerShape[];
  get(name: string): DesignerShape | undefined;
  remove(name: string): void;
  uniqueName(base: string): string;
  nextName(base: string): string;
  bringForward(name: string): void;
  sendBackward(name: string): void;
  bringToFront(name: string): void;
  sendToBack(name: string): void;
  group(shapes: DesignerShape[]): unknown;
  ungroup(shape: DesignerShape): unknown;
  addTextBox(
    name: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ): DesignerShape;
  addCameraShape(
    name: string,
    cellRange: string,
    x?: number,
    y?: number,
    width?: number,
    height?: number,
  ): DesignerShape;
  addFormControl(
    name: string,
    control: { objectType: string },
    x?: number,
    y?: number,
    width?: number,
    height?: number,
  ): DesignerShape;
  addPictureShape(
    name: string,
    src: string,
    x?: number,
    y?: number,
    width?: number,
    height?: number,
  ): DesignerShape;
  /** Core-only (like uniqueName/nextName): rebuild nested shape records (TASK 81 group paste). */
  importShapes(records: Record<string, unknown>[]): unknown[];
}

export function shapesOf(
  sheet: Worksheet,
): ShapeCollectionInternals & Worksheet['shapes'] {
  return extendView<ShapeCollectionInternals, Worksheet['shapes']>(
    sheet.shapes,
  );
}
