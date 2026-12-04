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
 * Cell types. The Base class is extensible exactly like the documented custom
 * cell type tutorial: paint/paintContent draw, getHitInfo/process* handle
 * pointer input and createEditorElement/getEditorValue/setEditorValue bridge
 * the HTML editor.
 */

export class Base {
  typeName = '0';
  constructor() {}
  createEditorElement(_context?: unknown): HTMLElement {
    return createCellEditor();
  }
  activateEditor(_editorContext: HTMLElement, _cellStyle: Style, _cellRect: CellRect, _context?: unknown): void {}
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
  getAutoFitHeight(_value: unknown, text: string, cellStyle: Style, zoomFactor: number): number {
    return cellAutoFitHeight(text, cellStyle, zoomFactor);
  }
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
  updateEditor(_editorContext: HTMLElement, _cellStyle: Style, cellRect: CellRect): CellRect {
    return cellRect;
  }
  updateEditorContainer(editorContext: HTMLElement, editorBounds: CellRect, _cellStyle: Style): void {
    sizeCellEditor(editorContext, editorBounds);
  }
  updateImeMode(_editorContext: HTMLElement, _imeMode: number, _context?: unknown): void {}
  isImeAware(_context?: unknown): boolean {
    return true;
  }
  isReservedKey(_event: KeyboardEvent, _context?: unknown): boolean {
    return false;
  }
  isEditingValueChanged(oldValue: unknown, newValue: unknown, _context?: unknown): boolean {
    return !Object.is(oldValue, newValue);
  }
  processKeyDown(_event: KeyboardEvent, _context?: unknown): boolean { return false; }
  processKeyUp(_event: KeyboardEvent, _context?: unknown): boolean { return false; }
  processMouseDown(_hitInfo: unknown): boolean { return false; }
  processMouseEnter(_hitInfo: unknown): boolean { return false; }
  processMouseLeave(_hitInfo: unknown): boolean { return false; }
  processMouseMove(_hitInfo: unknown): boolean { return false; }
  processMouseUp(_hitInfo: unknown): boolean { return false; }
  getHitInfo(_x: number, _y: number, _cellStyle: Style, _cellRect: CellRect, _context?: unknown): unknown {
    return null;
  }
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
