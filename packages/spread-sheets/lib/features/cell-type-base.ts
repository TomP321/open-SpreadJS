import { asRecord } from '../object-access.ts';
import { Style, clone } from '../primitives.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { instanceProperties } from '../not-implemented.ts';
import type { CellRect } from './cell-type-context.ts';
import type { GeneralFormatter } from '../formatter.ts';
import { formatValue, parseCellText } from './cell-type-value.ts';
import { paintCellText } from './cell-type-text-paint.ts';
import { cellAutoFitHeight, cellAutoFitWidth } from './cell-type-autofit.ts';
import {
  createCellEditor,
  setCellEditorValue,
  sizeCellEditor,
} from './cell-type-editor.ts';

/**
 * Classe base per un renderer di cella personalizzato: ridefinisci paintContent per disegnare il valore
 * e i metodi dell'editor per gestirne la rappresentazione testuale.
 * @remarks Gli hook di input della classe base restituiscono false o null; la griglia gestisce separatamente
 * le interazioni predefinite e non invoca automaticamente tutti gli hook personalizzati.
 */
export class Base {
  /** Identificatore testuale usato dal registro JSON dei tipi di cella; non è un'etichetta da mostrare. */
  typeName = '0';
  constructor() {}
  /** Crea un div modificabile (contenteditable); richiede il DOM. */
  createEditorElement(_context?: unknown): HTMLElement {
    return createCellEditor();
  }
  /** @remarks Hook di estensione senza effetti; ridefiniscilo per gestire l'attivazione. */
  activateEditor(
    _editorContext: HTMLElement,
    _cellStyle: Style,
    _cellRect: CellRect,
    _context?: unknown,
  ): void {}
  /** @remarks Hook di estensione senza effetti; ridefiniscilo per liberare le risorse. */
  deactivateEditor(_editorContext: HTMLElement, _context?: unknown): void {}
  focus(editorContext: HTMLElement, _context?: unknown): void {
    editorContext.focus();
  }
  format(
    value: unknown,
    format: GeneralFormatter | string,
    _formattedData?: unknown,
    _context?: unknown,
  ): string {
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
    if (settings && typeof settings === 'object')
      for (const [key, value] of Object.entries(asRecord(settings)))
        if (key !== 'typeName') asRecord(this)[key] = deserializeValue(value);
  }
  /** Stima l'altezza in pixel dal numero di righe, dalla dimensione del font e dal fattore di zoom. */
  getAutoFitHeight(
    _value: unknown,
    text: string,
    cellStyle: Style,
    zoomFactor: number,
  ): number {
    return cellAutoFitHeight(text, cellStyle, zoomFactor);
  }
  /** Stima la larghezza del testo in pixel tramite la misura su canvas e il fattore di zoom. */
  getAutoFitWidth(
    _value: unknown,
    text: string,
    cellStyle: Style,
    zoomFactor: number,
  ): number {
    return cellAutoFitWidth(text, cellStyle, zoomFactor);
  }
  getEditorValue(editorContext: HTMLElement, _context?: unknown): unknown {
    // Custom editors may expose input-like members even on a generic HTMLElement.
    return (
      (editorContext as HTMLInputElement).value ?? editorContext.textContent
    );
  }
  setEditorValue(
    editorContext: HTMLElement,
    value: unknown,
    _context?: unknown,
  ): void {
    setCellEditorValue(editorContext, value);
  }
  selectAll(editorContext: HTMLElement, _context?: unknown): void {
    // Custom editors may expose input-like members even on a generic HTMLElement.
    (editorContext as HTMLInputElement).select?.();
  }
  /** Restituisce il rettangolo ricevuto senza modificarlo (coordinate in pixel). */
  updateEditor(
    _editorContext: HTMLElement,
    _cellStyle: Style,
    cellRect: CellRect,
  ): CellRect {
    return cellRect;
  }
  /** Applica all'editor DOM le dimensioni e la posizione in pixel. */
  updateEditorContainer(
    editorContext: HTMLElement,
    editorBounds: CellRect,
    _cellStyle: Style,
  ): void {
    sizeCellEditor(editorContext, editorBounds);
  }
  /** @remarks Non implementato: non viene applicata alcuna configurazione IME. */
  updateImeMode(
    _editorContext: HTMLElement,
    _imeMode: number,
    _context?: unknown,
  ): void {}
  /** Restituisce true di default; non configura l'IME del browser. */
  isImeAware(_context?: unknown): boolean {
    return true;
  }
  /** Restituisce false di default per consentire al contenitore di gestire il tasto. */
  isReservedKey(_event: KeyboardEvent, _context?: unknown): boolean {
    return false;
  }
  /** Confronta i valori secondo la semantica di Object.is, senza confronto profondo. */
  isEditingValueChanged(
    oldValue: unknown,
    newValue: unknown,
    _context?: unknown,
  ): boolean {
    return !Object.is(oldValue, newValue);
  }
  /** Restituisce false di default; ridefiniscilo per gestire eventi di input personalizzati. */
  processKeyDown(_event: KeyboardEvent, _context?: unknown): boolean {
    return false;
  }
  /** Restituisce false di default; ridefiniscilo per gestire eventi di input personalizzati. */
  processKeyUp(_event: KeyboardEvent, _context?: unknown): boolean {
    return false;
  }
  /** Restituisce false di default; ridefiniscilo per gestire eventi di input personalizzati. */
  processMouseDown(_hitInfo: unknown): boolean {
    return false;
  }
  /** Restituisce false di default; ridefiniscilo per gestire eventi di input personalizzati. */
  processMouseEnter(_hitInfo: unknown): boolean {
    return false;
  }
  /** Restituisce false di default; ridefiniscilo per gestire eventi di input personalizzati. */
  processMouseLeave(_hitInfo: unknown): boolean {
    return false;
  }
  /** Restituisce false di default; ridefiniscilo per gestire eventi di input personalizzati. */
  processMouseMove(_hitInfo: unknown): boolean {
    return false;
  }
  /** Restituisce false di default; ridefiniscilo per gestire eventi di input personalizzati. */
  processMouseUp(_hitInfo: unknown): boolean {
    return false;
  }
  /** Restituisce null di default; i tipi personalizzati possono ridefinirlo per descrivere il punto colpito. */
  getHitInfo(
    _x: number,
    _y: number,
    _cellStyle: Style,
    _cellRect: CellRect,
    _context?: unknown,
  ): unknown {
    return null;
  }
  /** Disegna nel rettangolo del canvas indicato in pixel, delegando a paintContent. */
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
  /** Copia i campi enumerabili non di tipo funzione e l'identificatore del tipo per la serializzazione. */
  toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    for (const [key, value] of Object.entries(this))
      if (
        key !== 'typeName' &&
        value !== undefined &&
        typeof value !== 'function'
      )
        result[key] = clone(value);
    return result;
  }
}

// TASK 100: `typeName` is a declared data property; instances carry the value
// ('0' on Base, '1' on Text, ...), the prototype keeps the lazy accessor so the
// member descriptor exists without the NotImplemented fallback.
instanceProperties(Base, 'typeName');
