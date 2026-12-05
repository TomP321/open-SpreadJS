import type { Worksheet } from './worksheet.ts';
import { Comment } from './comments.ts';
import { GC } from './generated/enums.ts';
import { LineBorder, Range, Style } from './primitives.ts';
import { instanceProperties } from './not-implemented.ts';
import { applyNamedCellTemplate } from './named-cell-templates.ts';
import { rangeToHtml } from './range/html-table.ts';
import { setRangeBorder } from './range/set-border.ts';
import {
  setRangeWidth,
  setRangeHeight,
  setRangeVisible,
  setRangeResizable,
} from './range/axis-setters.ts';
import { installRangeStyleAccessors } from './range/style-accessors.ts';
export { adjustFormula } from './range/adjust-formula.ts';

interface Accessor {
  (): unknown;
  (value: unknown): CellRange;
}
/**
 * Vista collegata a una porzione rettangolare di Worksheet, con metodi concatenabili per valori e formattazione.
 * Le coordinate numeriche partono da zero; -1 indica un intero asse. I getter leggono
 * una cella, mentre i setter si applicano all’intervallo e in genere lo restituiscono.
 * @example
 * sheet.getRange(0, 0, 2, 1).value(5).backColor('yellow');
 */
export class CellRange {
  declare allowEditInCell: Accessor;
  declare backColor: Accessor;
  declare backgroundImage: Accessor;
  declare backgroundImageLayout: Accessor;
  declare borderBottom: Accessor;
  declare borderLeft: Accessor;
  declare borderRadius: Accessor;
  declare borderRight: Accessor;
  declare borderTop: Accessor;
  /** Configura i pulsanti disegnati e i relativi comandi; un simbolo da solo non esegue un'azione. */
  declare cellButtons: Accessor;
  declare cellPadding: Accessor;
  declare cellType: Accessor;
  /** Configura angoli ripiegati e immagini decorative; le posizioni degli angoli possono essere combinate come flag. */
  declare decoration: Accessor;
  declare diagonalDown: Accessor;
  declare diagonalUp: Accessor;
  /** @remarks Parziale: memorizza e serializza le definizioni dei menu a discesa senza avviarne gli editor. */
  declare dropDowns: Accessor;
  declare font: Accessor;
  declare fontFamily: Accessor;
  declare fontSize: Accessor;
  declare fontStyle: Accessor;
  declare fontWeight: Accessor;
  declare foreColor: Accessor;
  declare formatter: Accessor;
  declare hAlign: Accessor;
  declare hidden: Accessor;
  /** @remarks Parziale: memorizza la modalità IME richiesta; non modifica l'IME del browser. */
  declare imeMode: Accessor;
  declare isVerticalText: Accessor;
  /** Configura allineamento, visibilità, font e margini del testo in filigrana della cella. */
  declare labelOptions: Accessor;
  declare locked: Accessor;
  /** Configura l'oggetto maschera (pattern e opzioni dei segnaposto/caratteri letterali) usato dall'editor interattivo; non valida i valori già presenti nelle celle. */
  declare mask: Accessor;
  declare name: Accessor;
  declare parentName: Accessor;
  declare showEllipsis: Accessor;
  declare shrinkToFit: Accessor;
  declare tabStop: Accessor;
  declare textDecoration: Accessor;
  declare textDirection: Accessor;
  declare textIndent: Accessor;
  declare textOrientation: Accessor;
  declare themeFont: Accessor;
  declare vAlign: Accessor;
  declare watermark: Accessor;
  declare wordWrap: Accessor;
  declare quotePrefix: Accessor;
  constructor(
    public sheet: Worksheet,
    public row: number,
    public col: number,
    public rowCount = 1,
    public colCount = 1,
    public sheetArea: number = GC.Spread.Sheets.SheetArea.viewport,
  ) {}
  private extent(): Range {
    return new Range(
      this.row,
      this.col,
      this.rowCount,
      this.colCount,
    ).normalized(
      this.sheet.getRowCount(this.sheetArea),
      this.sheet.getColumnCount(this.sheetArea),
    );
  }
  _each(callback: (row: number, col: number) => void, style = false): void {
    if (style && this.row === -1 && this.col === -1) {
      callback(-1, -1);
      return;
    }
    if (style && this.row === -1) {
      for (let c = this.col; c < this.col + this.colCount; c++) callback(-1, c);
      return;
    }
    if (style && this.col === -1) {
      for (let r = this.row; r < this.row + this.rowCount; r++) callback(r, -1);
      return;
    }
    const range = this.extent();
    this.sheet.suspendPaint();
    this.sheet.suspendCalcService();
    try {
      for (let r = range.row; r < range.row + range.rowCount; r++)
        for (let c = range.col; c < range.col + range.colCount; c++)
          callback(r, c);
    } finally {
      this.sheet.resumeCalcService();
      this.sheet.resumePaint();
    }
  }
  /** Legge il valore della prima cella oppure scrive lo stesso valore in tutto l’intervallo. */
  value(): unknown;
  value(value: unknown): this;
  value(value?: unknown): unknown {
    if (!arguments.length)
      return this.sheet.getValue(
        Math.max(0, this.row),
        Math.max(0, this.col),
        this.sheetArea,
      );
    this._each((r, c) => this.sheet.setValue(r, c, value, this.sheetArea));
    return this;
  }
  /** Legge il testo visualizzato nella prima cella oppure interpreta il testo passato in tutto l’intervallo. */
  text(): string;
  text(value: string): this;
  text(value?: string): string | this {
    if (value === undefined)
      return this.sheet.getText(
        Math.max(0, this.row),
        Math.max(0, this.col),
        this.sheetArea,
      );
    this._each((r, c) => this.sheet.setText(r, c, value, this.sheetArea));
    return this;
  }
  /** Legge la prima formula oppure scrive una formula in tutto l’intervallo, traslando i riferimenti relativi se richiesto. */
  formula(): string | null;
  formula(value: string, autoAdjustReference?: boolean): this;
  formula(value?: string, autoAdjustReference = false): string | null | this {
    if (value === undefined)
      return this.sheet.getFormula(
        Math.max(0, this.row),
        Math.max(0, this.col),
        this.sheetArea,
      );
    this._each((r, c) =>
      this.sheet.setFormula(
        r,
        c,
        autoAdjustReference
          ? this.sheet._translateFormula(
              value,
              r - Math.max(0, this.row),
              c - Math.max(0, this.col),
            )
          : value,
        this.sheetArea,
      ),
    );
    return this;
  }
  tag(): unknown;
  tag(value: unknown): this;
  tag(value?: unknown): unknown {
    if (!arguments.length)
      return this.sheet.getTag(
        Math.max(0, this.row),
        Math.max(0, this.col),
        this.sheetArea,
      );
    this._each((r, c) => this.sheet.setTag(r, c, value, this.sheetArea));
    return this;
  }
  comment(): Comment | null;
  comment(value: Comment): this;
  comment(value?: Comment): Comment | null | this {
    if (value === undefined)
      return this.sheet.comments.get(
        Math.max(0, this.row),
        Math.max(0, this.col),
      );
    this._each((r, c) => this.sheet.comments.add(r, c, value.text()));
    return this;
  }
  defaultValue(): unknown;
  defaultValue(value: unknown): this;
  defaultValue(value?: unknown): unknown {
    if (!arguments.length)
      return this.sheet.getDefaultValue(
        Math.max(0, this.row),
        Math.max(0, this.col),
      );
    this._each((r, c) => this.sheet.setDefaultValue(r, c, value));
    return this;
  }
  altText(): unknown;
  altText(value: string): this;
  altText(value?: string): unknown {
    if (value === undefined)
      return this.sheet.getAltText(
        Math.max(0, this.row),
        Math.max(0, this.col),
        this.sheetArea,
      );
    this._each((r, c) => this.sheet.setAltText(r, c, value, this.sheetArea));
    return this;
  }
  bindingPath(): string;
  bindingPath(value: string): this;
  bindingPath(value?: string): string | this {
    if (value === undefined)
      return this.sheet.getBindingPath(
        Math.max(0, this.row),
        Math.max(0, this.col),
      );
    this._each((r, c) => this.sheet.setBindingPath(r, c, value));
    return this;
  }
  validator(): unknown;
  validator(value: unknown): this;
  validator(value?: unknown): unknown {
    if (!arguments.length)
      return this.sheet.getDataValidator(
        Math.max(0, this.row),
        Math.max(0, this.col),
        this.sheetArea,
      );
    this._each((r, c) =>
      this.sheet.setDataValidator(r, c, value, this.sheetArea),
    );
    return this;
  }
  /** Legge o imposta la larghezza delle colonne in pixel. */
  width(): number | undefined;
  width(value: number): this;
  width(value?: number): number | undefined | this {
    if (value === undefined)
      return this.sheet.getColumnWidth(Math.max(0, this.col), this.sheetArea);
    const range = this.extent();
    setRangeWidth.call(this, range, value);
    return this;
  }
  /** Legge o imposta l’altezza delle righe in pixel. */
  height(): number | undefined;
  height(value: number): this;
  height(value?: number): number | undefined | this {
    if (value === undefined)
      return this.sheet.getRowHeight(Math.max(0, this.row), this.sheetArea);
    const range = this.extent();
    setRangeHeight.call(this, range, value);
    return this;
  }
  visible(): boolean;
  visible(value: boolean): this;
  visible(value?: boolean): boolean | this {
    if (value === undefined)
      return this.row === -1
        ? this.sheet.getColumnVisible(Math.max(0, this.col), this.sheetArea)
        : this.sheet.getRowVisible(Math.max(0, this.row), this.sheetArea);
    const range = this.extent();
    setRangeVisible.call(this, range, value);
    return this;
  }
  resizable(): boolean;
  resizable(value: boolean): this;
  resizable(value?: boolean): boolean | this {
    if (value === undefined)
      return this.row === -1
        ? this.sheet.getColumnResizable(Math.max(0, this.col), this.sheetArea)
        : this.sheet.getRowResizable(Math.max(0, this.row), this.sheetArea);
    const range = this.extent();
    setRangeResizable.call(this, range, value);
    return this;
  }
  setStyle(value: Style): void {
    this._each(
      (r, c) => this.sheet.setStyle(r, c, value, this.sheetArea),
      true,
    );
  }
  setStyleName(value: string): void {
    this._each(
      (r, c) => this.sheet.setStyleName(r, c, value, this.sheetArea),
      true,
    );
  }
  setBorder(
    border: LineBorder,
    options: {
      all?: boolean;
      outline?: boolean;
      inside?: boolean;
      innerHorizontal?: boolean;
      innerVertical?: boolean;
      top?: boolean;
      left?: boolean;
      right?: boolean;
      bottom?: boolean;
    },
  ): void {
    setRangeBorder.call(this, this.extent(), border, options);
  }
  /** Applica il raggio alle celle; il parametro options al momento è ignorato. */
  setBorderRadius(value: string | undefined, _options: object = {}): void {
    this._each((r, c) =>
      this.sheet._setStyleProperty(r, c, 'borderRadius', value, this.sheetArea),
    );
  }
  /** Cancella solo i dati indicati dalla maschera StorageType; se omessa, non cancella nulla. */
  clear(type: number): void {
    // Trial probe: without a storage mask `CellRange.clear()` clears nothing
    // (`StorageType` has no `all` member in the trial either).
    if (type === undefined) return;
    this.sheet.clear(
      this.row,
      this.col,
      this.rowCount,
      this.colCount,
      this.sheetArea,
      type,
    );
  }
  /**
   * Serialises the range as an HTML table (`CellRange.toHtml`), following the
   * trial's output: one `<td>` per visible cell, `rowSpan`/`colSpan` for merged
   * cells, the cell's resolved style as an inline `style` attribute and the
   * sheet's gridline colour as the border of unstyled cells.
   * `headerOptions` only applies to whole-row/whole-column ranges;
   * `includeStyle` (default `true`) switches the inline styles off.
   */
  toHtml(headerOptions?: number, includeStyle = true): string {
    return rangeToHtml(this, headerOptions, includeStyle);
  }
  /** Applies a registered named cell template to every cell of the range. */
  applyNamedCellTemplate(name: string): void {
    applyNamedCellTemplate(
      this.sheet,
      name,
      this.row,
      this.col,
      this.rowCount,
      this.colCount,
      this.sheetArea,
    );
  }
}
instanceProperties(
  CellRange,
  'sheet',
  'row',
  'col',
  'rowCount',
  'colCount',
  'sheetArea',
);
installRangeStyleAccessors(CellRange);
