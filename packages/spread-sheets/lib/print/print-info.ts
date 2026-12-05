import type { Worksheet } from '../worksheet.ts';
import { instanceProperties } from '../not-implemented.ts';
import { PaperSize } from './paper-size.ts';
import { PRINT_INFO_DEFAULTS, cloneHeaderFooter, type PrintInfoPlain, type PrintMargins, type WatermarkItem, type PageCustomHeaderFooterOptions, type PageHeaderFooterInput } from './print-options.ts';
import { contentBounds } from './content-bounds.ts';
import { readPrintArea } from './print-area.ts';
import { storePlainField } from './plain-store.ts';
import { serializePrintInfo } from './info-serialization.ts';
import { GC } from '../generated/enums.ts';

const Print = GC.Spread.Sheets.Print;

/** Get/set pair: getter returns the field type, setter returns the instance. */
type PlainAccessor<K extends keyof PrintInfoPlain> = {
  (): PrintInfoPlain[K];
  (value: PrintInfoPlain[K] | number | boolean | string | WatermarkItem[]): PrintInfo;
};

/**
 * Per-worksheet settings shared by browser printing and PDF pagination.
 * Call an accessor without arguments to read it, or with a value to set it
 * and continue chaining. Get the bound instance from sheet.printInfo();
 * the print-area coordinates are persisted in the sheet's Print_Area name.
 * @example
 * sheet.printInfo().orientation(GC.Spread.Sheets.Print.PrintPageOrientation.landscape).fitPagesWide(1);
 */
export class PrintInfo {
  private _sheet: Worksheet | undefined;
  private _touched = new Set<string>();
  private _change?: () => void;
  private _plain: PrintInfoPlain = {
    bestFitColumns: false, bestFitRows: false, blackAndWhite: false, centering: 0,
    differentFirstPage: false, differentOddAndEvenPages: false, firstPageNumber: 1,
    fitPagesTall: -1, fitPagesWide: -1, orientation: 1, pageOrder: 0, pageRange: '',
    qualityFactor: 2, repeatColumnEnd: -1, repeatColumnStart: -1, repeatRowEnd: -1,
    repeatRowStart: -1, showBorder: true, showColumnHeader: 0, showGridLine: false,
    showRowHeader: 0, useMax: true, zoomFactor: 1, watermark: [],
  };
  /** Last object assigned to `margin()`, kept verbatim; null means never assigned. */
  private _marginRaw: Partial<PrintMargins> | null = null;

  /**
   * Effective margins: the assigned object merged over the defaults.
   * @internal Geometry and dialog code use this, not the public getter, which
   * (like the reference) returns exactly what was last assigned.
   */
  _marginEffective(): PrintMargins {
    return { ...PRINT_INFO_DEFAULTS.margin, ...(this._marginRaw ?? {}) };
  }
  private _paperSize = new PaperSize();
  /**
   * Last object assigned to `pageHeaderFooter()`, kept verbatim (official
   * TASK 117 probe: the getter and the JSON echo exactly what was set — no
   * empty-string padding); null means never assigned.
   */
  private _pageHeaderFooter: PageCustomHeaderFooterOptions | null = null;
  /** Unbound fallback for the print-area range. */
  private _range = { rowStart: -1, rowEnd: -1, columnStart: -1, columnEnd: -1 };

  constructor(sheet?: Worksheet) {
    this._sheet = sheet;
  }
  /** @internal Called after any value changes (invalidates page geometry). */
  _onChange(handler?: () => void): void {
    this._change = handler;
  }

  /** Coerce `value` to the type of plain field `name` (by its default) and store it. */
  private _plainStore(name: keyof PrintInfoPlain, value: boolean | number | string | WatermarkItem[] | null): void {
    storePlainField(this._plain, this._touched, name, value);
    this._change?.();
  }

  private _plainAccessor<K extends keyof PrintInfoPlain>(name: K): PlainAccessor<K> {
    const read = (): PrintInfoPlain[K] => this._plain[name];
    const write = (value: PrintInfoPlain[K] | number | boolean | string | WatermarkItem[]): PrintInfo => {
      this._plainStore(name, value);
      return this;
    };
    // Overloaded declaration: the visible type is exactly PlainAccessor<K>,
    // so no assertion is needed on return.
    function readWrite(): PrintInfoPlain[K];
    function readWrite(value: PrintInfoPlain[K] | number | boolean | string | WatermarkItem[]): PrintInfo;
    function readWrite(value?: PrintInfoPlain[K] | number | boolean | string | WatermarkItem[]): PrintInfoPlain[K] | PrintInfo {
      return value === undefined ? read() : write(value);
    }
    return readWrite;
  }

  /** @remarks Not implemented: stored and serialized; pagination uses the current column widths. */
  bestFitColumns = this._plainAccessor('bestFitColumns');
  /** @remarks Not implemented: stored and serialized; pagination uses the current row heights. */
  bestFitRows = this._plainAccessor('bestFitRows');
  /** Applies a grayscale CSS class in browser printing; not implemented for vector PDF export. */
  blackAndWhite = this._plainAccessor('blackAndWhite');
  /** Choose the horizontal or vertical offset inside the printable area using PrintCentering. */
  centering = this._plainAccessor('centering');
  /** Use the first-page header/footer section when present, before odd/even or normal sections. */
  differentFirstPage = this._plainAccessor('differentFirstPage');
  /** Select odd/even header/footer sections by the displayed page number, falling back to normal. */
  differentOddAndEvenPages = this._plainAccessor('differentOddAndEvenPages');
  /** Initial displayed page number (positive integers); automatic numbering starts at 1. */
  firstPageNumber = this._plainAccessor('firstPageNumber');
  /** Upper target for vertical page count; 0 normalizes to -1 (automatic). Fit only shrinks the zoom. */
  fitPagesTall = this._plainAccessor('fitPagesTall');
  /** Upper target for horizontal page count; 0 normalizes to -1 (automatic). Fit only shrinks the zoom. */
  fitPagesWide = this._plainAccessor('fitPagesWide');
  /** Order row/column page bands; auto currently traverses down then across. */
  pageOrder = this._plainAccessor('pageOrder');
  /** Comma-separated 1-based page positions or ranges (e.g. "1,3-5"); empty means all pages. */
  pageRange = this._plainAccessor('pageRange');
  /** Raster scale for browser printing, rounded and clamped to 1–4; ignored by vector PDF export. */
  qualityFactor = this._plainAccessor('qualityFactor');
  /** Inclusive zero-based last repeated column; a negative or reversed range disables repeats. */
  repeatColumnEnd = this._plainAccessor('repeatColumnEnd');
  /** Zero-based first repeated column, drawn before each page body. */
  repeatColumnStart = this._plainAccessor('repeatColumnStart');
  /** Inclusive zero-based last repeated row; a negative or reversed range disables repeats. */
  repeatRowEnd = this._plainAccessor('repeatRowEnd');
  /** Zero-based first repeated row, drawn before each page body. */
  repeatRowStart = this._plainAccessor('repeatRowStart');
  showBorder = this._plainAccessor('showBorder');
  /** PrintVisibilityType for column headings; showOnce reserves header space on every page. */
  showColumnHeader = this._plainAccessor('showColumnHeader');
  showGridLine = this._plainAccessor('showGridLine');
  /** PrintVisibilityType for row headings; showOnce reserves header space on every page. */
  showRowHeader = this._plainAccessor('showRowHeader');
  /** @remarks Not implemented as a switch: pagination uses Print_Area or detected content bounds regardless of this flag. */
  useMax = this._plainAccessor('useMax');
  /** Scale ratio (1 = 100%) before any fit-to-page reduction. */
  zoomFactor = this._plainAccessor('zoomFactor');
  /** Images positioned in CSS pixels from the printable-area origin; missing images are omitted. */
  watermark = this._plainAccessor('watermark');

  /** Margins in hundredths of an inch. Each assignment replaces the previous partial record; rendering fills missing keys with defaults. */
  margin(): PrintMargins;
  margin(value: Partial<PrintMargins>): this;
  margin(value?: Partial<PrintMargins>): PrintMargins | this {
    if (value === undefined)
      // The compatibility getter is typed as complete but returns the assigned partial margins verbatim.
      return this._marginRaw ? { ...this._marginRaw } as PrintMargins : { ...PRINT_INFO_DEFAULTS.margin };
    // The reference stores the assigned object verbatim: later calls replace
    // it entirely (a partial assignment does not merge with the previous one).
    const next: Partial<PrintMargins> = {};
    // The defaults contain exactly the margin keys; Object.keys widens them to string.
    for (const key of Object.keys(PRINT_INFO_DEFAULTS.margin) as (keyof PrintMargins)[])
      if (value[key] !== undefined) next[key] = Number(value[key]);
    this._marginRaw = next;
    this._touched.add('margin');
    this._change?.();
    return this;
  }
  /** Landscape swaps paper dimensions; other supplied codes normalize to portrait. */
  orientation(): number;
  orientation(value: number): this;
  orientation(value?: number): number | this {
    if (value === undefined) return this._plain.orientation;
    this._plain.orientation = Number(value) === Print.PrintPageOrientation.landscape ? Print.PrintPageOrientation.landscape : Print.PrintPageOrientation.portrait;
    if (this._plain.orientation === PRINT_INFO_DEFAULTS.orientation) this._touched.delete('orientation');
    else this._touched.add('orientation');
    this._change?.();
    return this;
  }
  /** Assign partial normal/first/odd/even sections. The getter returns a detached copy; omitted fields stay absent. */
  pageHeaderFooter(): PageCustomHeaderFooterOptions;
  pageHeaderFooter(value: Partial<Record<'normal' | 'first' | 'odd' | 'even', PageHeaderFooterInput>>): this;
  pageHeaderFooter(value?: Partial<Record<'normal' | 'first' | 'odd' | 'even', PageHeaderFooterInput>>): PageCustomHeaderFooterOptions | this {
    if (value === undefined) return structuredClone(this._pageHeaderFooter ?? { normal: cloneHeaderFooter(undefined) });
    // The reference stores the assigned object verbatim (TASK 117 probe: the
    // getter and the JSON echo exactly the given keys — no padding).
    // Compatibility exposes complete sections even when the caller assigned partial ones.
    this._pageHeaderFooter = structuredClone(value) as PageCustomHeaderFooterOptions;
    this._touched.add('pageHeaderFooter');
    this._change?.();
    return this;
  }
  /** Read the live PaperSize or replace it with a size instance or a dimensions record. */
  paperSize(): PaperSize;
  paperSize(value: PaperSize | Partial<{ width: number; height: number; kind: number }>): this;
  paperSize(value?: PaperSize | Partial<{ width: number; height: number; kind: number }>): PaperSize | this {
    if (value === undefined) return this._paperSize;
    if (value instanceof PaperSize) this._paperSize = value;
    else this._paperSize = PaperSize._fromJSON(value);
    this._touched.add('paperSize');
    this._change?.();
    return this;
  }

  /* ---------------------------------------------------- print-area range */

  /** @internal Parse the bound sheet's `Print_Area` defined name. */
  _printArea(): { row1: number; col1: number; row2: number; col2: number } | null {
    return readPrintArea(this._sheet);
  }
  private _rangeGet(key: 'rowStart' | 'rowEnd' | 'columnStart' | 'columnEnd'): number {
    const area = this._printArea();
    if (!area) return this._range[key];
    switch (key) {
      case 'rowStart': return area.row1;
      case 'rowEnd': return area.row2;
      case 'columnStart': return area.col1;
      default: return area.col2;
    }
  }
  private _rangeAccessor(key: 'rowStart' | 'rowEnd' | 'columnStart' | 'columnEnd'): { (): number; (value: number): PrintInfo } {
    const readWrite = (value?: number): number | this => {
      if (value === undefined) return this._rangeGet(key);
      const next = {
        rowStart: this._rangeGet('rowStart'),
        rowEnd: this._rangeGet('rowEnd'),
        columnStart: this._rangeGet('columnStart'),
        columnEnd: this._rangeGet('columnEnd'),
      };
      next[key] = Number(value);
      this._range = next;
      this._touched.add(key);
      this._change?.();
      if (this._sheet) {
        // Keep the defined name in sync; it owns persistence.
        if (next.rowStart < 0 || next.rowEnd < 0 || next.columnStart < 0 || next.columnEnd < 0)
          this._sheet._clearPrintAreaName();
        else
          this._sheet._setPrintAreaRange(
            Math.min(next.rowStart, next.rowEnd), Math.min(next.columnStart, next.columnEnd),
            Math.max(next.rowStart, next.rowEnd), Math.max(next.columnStart, next.columnEnd),
          );
      }
      return this;
    };
    // The arrow implements both overloads via the undefined guard; keep its lexical receiver and descriptor.
    return readWrite as { (): number; (value: number): PrintInfo };
  }
  /** Inclusive zero-based first print row; a negative endpoint clears the bound Print_Area name. */
  rowStart = this._rangeAccessor('rowStart');
  /** Inclusive zero-based last print row. */
  rowEnd = this._rangeAccessor('rowEnd');
  /** Inclusive zero-based first print column. */
  columnStart = this._rangeAccessor('columnStart');
  /** Inclusive zero-based last print column. */
  columnEnd = this._rangeAccessor('columnEnd');

  /* ------------------------------------------------------------ internal */

  /** Replace values from a serialised sheet JSON `printInfo` object. */
  _fromJSON(json: Record<string, unknown> | undefined): void {
    if (!json) return;
    for (const key of Object.keys(this._plain))
      if (json[key] !== undefined) {
        let value = json[key];
        // Same "0 means auto (-1)" normalisation as the public setters (TASK 117).
        if ((key === 'fitPagesTall' || key === 'fitPagesWide') && Number(value) === 0) value = -1;
        Object.assign(this._plain, { [key]: value });
        this._touched.add(key);
      }
    if (json.margin) {
      // SSJSON carries a partial margin record; retain the existing permissive spread semantics.
      this._marginRaw = { ...PRINT_INFO_DEFAULTS.margin, ...(json.margin as Partial<PrintMargins>) };
      this._touched.add('margin');
    }
    if (json.paperSize) {
      // The paper-size reader accepts the stored partial record and owns its coercions.
      this._paperSize = PaperSize._fromJSON(json.paperSize as Partial<{ width: number; height: number; kind: number }>);
      this._touched.add('paperSize');
    }
    if (json.pageHeaderFooter) {
      // SSJSON stores the section payload verbatim; do not pad or validate it on load.
      this._pageHeaderFooter = structuredClone(json.pageHeaderFooter) as PageCustomHeaderFooterOptions;
      this._touched.add('pageHeaderFooter');
    }
    // Preserve the known range-key union for indexing the internal range record.
    for (const key of ['rowStart', 'rowEnd', 'columnStart', 'columnEnd'] as const)
      if (json[key] !== undefined) {
        this._range[key] = Number(json[key]);
        this._touched.add(key);
      }
    this._change?.();
  }

  /** Serialise for `sheet.toJSON()` and the public `printInfo().toJSON()`. */
  toJSON(): Record<string, unknown> {
    return this._toJSON();
  }
  /** @internal Serialise for `sheet.toJSON()`: always the paper size, plus touched fields. */
  _toJSON(): Record<string, unknown> {
    return serializePrintInfo(this._paperSize, this._plain, this._touched, this._marginRaw, this._pageHeaderFooter, !!this._sheet, this._range);
  }

  /** Copy all values onto another instance (used by `sheet.printInfo(pi)`). */
  _copyTo(target: PrintInfo): void {
    target._plain = structuredClone(this._plain);
    target._touched = new Set(this._touched);
    target._marginRaw = this._marginRaw ? { ...this._marginRaw } : null;
    target._paperSize = PaperSize._fromJSON(this._paperSize._toJSON());
    target._pageHeaderFooter = structuredClone(this._pageHeaderFooter);
    target._range = { ...this._range };
  }

  /** True when the named field was explicitly assigned (drives persistence). */
  _hasTouched(name: string): boolean {
    return this._touched.has(name);
  }

  /** Page content bounds: the print area when set, otherwise the used range. */
  /**
   * Rows/columns actually printed. The reference takes the union of cell
   * values/formulas, cells that only carry a style, spans, and the rectangles
   * of pictures and shapes (TASK 117 probes a/f/i/v), ignores content lying
   * beyond the sheet's current row/column count (probe s) and answers a
   * completely empty sheet with no pages at all (probe m). Comments,
   * row/column styles and DOM floating objects do not count (probes p/q/x).
   */
  _contentBounds(sheet: Worksheet): { row1: number; col1: number; row2: number; col2: number } | null {
    const area = this._printArea();
    if (area) return area;
    return contentBounds(sheet);
  }
}

// PrintInfo's chainable accessors are created on each instance by the class
// fields above; these prototype accessors give every declared member its own
// descriptor (TASK 105, same pattern as `Range.row`), so no `NotImplemented`
// fallback is installed for PrintInfo.
instanceProperties(
  PrintInfo,
  'bestFitColumns', 'bestFitRows', 'blackAndWhite', 'centering', 'columnEnd', 'columnStart', 'differentFirstPage',
  'differentOddAndEvenPages', 'firstPageNumber', 'fitPagesTall', 'fitPagesWide', 'pageOrder', 'pageRange',
  'qualityFactor', 'repeatColumnEnd', 'repeatColumnStart', 'repeatRowEnd', 'repeatRowStart', 'rowEnd', 'rowStart',
  'showBorder', 'showColumnHeader', 'showGridLine', 'showRowHeader', 'useMax', 'watermark', 'zoomFactor',
);
