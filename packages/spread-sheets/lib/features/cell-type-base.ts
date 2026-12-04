import { asRecord } from '../object-access.ts';
import { Style, clone } from '../primitives.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { instanceProperties } from '../not-implemented.ts';
import type { CellRect } from './cell-type-context.ts';
import type { GeneralFormatter } from '../formatter.ts';
import { formatValue, parseCellText } from './cell-type-value.ts';
import { paintCellText } from './cell-type-text-paint.ts';
import { cellAutoFitHeight, cellAutoFitWidth } from './cell-type-autofit.ts';
import { createCellEditor, setCellEditorValue, sizeCellEditor } from './cell-type-editor.ts';

/**
 * Starting point for a custom cell renderer: override paintContent to draw a value
 * and the editor methods to handle its text representation.
 * @remarks The base input hooks return false or null; the grid dispatches built-in
 * interactions separately and does not automatically invoke every custom hook.
 */
export class Base {
  /** String identifier used by the cell-type JSON registry; not a display label. */
  typeName = '0';
  constructor() {}
  /** Creates a content-editable div; requires a DOM. */
  createEditorElement(_context?: unknown): HTMLElement {
    return createCellEditor();
  }
  /** @remarks No-op extension hook; override to perform activation work. */
  activateEditor(_editorContext: HTMLElement, _cellStyle: Style, _cellRect: CellRect, _context?: unknown): void {}
  /** @remarks No-op extension hook; override to perform cleanup. */
  deactivateEditor(_editorContext: HTMLElement, _context?: unknown): void {}
  focus(editorContext: HTMLElement, _context?: unknown): void {
    editorContext.focus();
  }
  format(value: unknown, format: GeneralFormatter | string, _formattedData?: unknown, _context?: unknown): string {
    return formatValue(value, format);
  }
  /**
   * `parse(text, formatStr, context)` — reads edited cell text back with the cell's format, the way
   * the trial answers it (probe f40ct2-parse / f40ct3-parse2): numeric text becomes a number
   * (`'1,234'` 1234, `'12%'` 0.12), `true`/`TRUE` a boolean, date-shaped text a local `Date`, an
   * empty string `null`, a `@` format keeps the text verbatim, a date format turns a number into the
   * Excel serial date, and a numeric format answers `null` for text it cannot read.
   */
  parse(text: string, formatStr?: string, _context?: unknown): unknown {
    return parseCellText(text, formatStr);
  }
  fromJSON(settings: unknown): void {
    if (settings && typeof settings === 'object') for (const [key, value] of Object.entries(asRecord(settings))) if (key !== 'typeName') asRecord(this)[key] = deserializeValue(value);
  }
  /** Estimates height in pixels from line count, font size and zoom multiplier. */
  getAutoFitHeight(_value: unknown, text: string, cellStyle: Style, zoomFactor: number): number {
    return cellAutoFitHeight(text, cellStyle, zoomFactor);
  }
  /** Estimates text width in pixels using canvas measurement and a zoom multiplier. */
  getAutoFitWidth(_value: unknown, text: string, cellStyle: Style, zoomFactor: number): number {
    return cellAutoFitWidth(text, cellStyle, zoomFactor);
  }
  getEditorValue(editorContext: HTMLElement, _context?: unknown): unknown {
    // Custom editors may expose input-like members even on a generic HTMLElement.
    return (editorContext as HTMLInputElement).value ?? editorContext.textContent;
  }
  setEditorValue(editorContext: HTMLElement, value: unknown, _context?: unknown): void {
    setCellEditorValue(editorContext, value);
  }
  selectAll(editorContext: HTMLElement, _context?: unknown): void {
    // Custom editors may expose input-like members even on a generic HTMLElement.
    (editorContext as HTMLInputElement).select?.();
  }
  /** Returns the supplied rectangle unchanged (pixel coordinates). */
  updateEditor(_editorContext: HTMLElement, _cellStyle: Style, cellRect: CellRect): CellRect {
    return cellRect;
  }
  /** Applies pixel bounds to the DOM editor. */
  updateEditorContainer(editorContext: HTMLElement, editorBounds: CellRect, _cellStyle: Style): void {
    sizeCellEditor(editorContext, editorBounds);
  }
  /** @remarks Not implemented: no IME configuration is applied. */
  updateImeMode(_editorContext: HTMLElement, _imeMode: number, _context?: unknown): void {}
  /** Returns true by default; does not configure the browser IME. */
  isImeAware(_context?: unknown): boolean {
    return true;
  }
  /** Returns false by default so the host can handle the key. */
  isReservedKey(_event: KeyboardEvent, _context?: unknown): boolean {
    return false;
  }
  /** Compares the values by Object.is semantics, not deep equality. */
  isEditingValueChanged(oldValue: unknown, newValue: unknown, _context?: unknown): boolean {
    return !Object.is(oldValue, newValue);
  }
  /** Returns false by default; override for custom input handling. */
  processKeyDown(_event: KeyboardEvent, _context?: unknown): boolean { return false; }
  /** Returns false by default; override for custom input handling. */
  processKeyUp(_event: KeyboardEvent, _context?: unknown): boolean { return false; }
  /** Returns false by default; override for custom input handling. */
  processMouseDown(_hitInfo: unknown): boolean { return false; }
  /** Returns false by default; override for custom input handling. */
  processMouseEnter(_hitInfo: unknown): boolean { return false; }
  /** Returns false by default; override for custom input handling. */
  processMouseLeave(_hitInfo: unknown): boolean { return false; }
  /** Returns false by default; override for custom input handling. */
  processMouseMove(_hitInfo: unknown): boolean { return false; }
  /** Returns false by default; override for custom input handling. */
  processMouseUp(_hitInfo: unknown): boolean { return false; }
  /** Returns null by default; custom types may override to describe a hit. */
  getHitInfo(_x: number, _y: number, _cellStyle: Style, _cellRect: CellRect, _context?: unknown): unknown {
    return null;
  }
  /** Draws within the supplied canvas rectangle in pixels by delegating to paintContent. */
  paint(
    ctx: CanvasRenderingContext2D,
    value: unknown,
    x: number,
    y: number,
    w: number,
    h: number,
    style: Style,
    context?: unknown,
  ): void {
    this.paintContent(ctx, value, x, y, w, h, style, context);
  }
  paintContent(
    ctx: CanvasRenderingContext2D,
    value: unknown,
    x: number,
    y: number,
    w: number,
    h: number,
    style: Style,
    _context?: unknown,
  ): void {
    // Style stores raw formatter values; the virtual format method must receive the original value unchanged.
    const text = this.format(value, (style.formatter as string) ?? 'General');
    paintCellText(ctx, text, x, y, w, h, style);
  }
  /** Copies enumerable non-function fields and the type identifier for serialization. */
  toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    for (const [key, value] of Object.entries(this))
      if (key !== 'typeName' && value !== undefined && typeof value !== 'function') result[key] = clone(value);
    return result;
  }
}

// TASK 100: `typeName` is a declared data property; instances carry the value
// ('0' on Base, '1' on Text, ...), the prototype keeps the lazy accessor so the
// member descriptor exists without the NotImplemented fallback.
instanceProperties(Base, 'typeName');
