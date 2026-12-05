import { asRecord } from '../object-access.ts';
import type { Worksheet } from '../worksheet.ts';
import { Range, clone } from '../primitives.ts';
import { SparklineSetting } from './sparkline-setting.ts';
import { sparklineRange } from './sparkline-range.ts';
import { paintSparkline } from './sparkline-paint-classic.ts';
import type { JsonRecord } from '../serialization.ts';
import { instanceProperties } from '../not-implemented.ts';
/**
 * Minigrafico ancorato a una cella e alimentato da un intervallo del foglio aggiornato in tempo reale. Usa Worksheet.setSparkline per associarlo.
 * @example
 * const spark = sheet.setSparkline(3, 0, new Range(0, 0, 3, 1), 0, 0);
 * spark.sparklineType(1);
 */
export class Sparkline {
  /** Coordinate di destinazione da zero; modificare questi campi non sposta la chiave di memorizzazione nel foglio. */
  row: number;
  column: number;
  _sheet?: Worksheet;
  private reference: Range;
  private sheetName: string | null = null;
  private orientation: number;
  private axis?: Range;
  private axisOrientation = 1;
  private displayAxis = false;
  private owner: SparklineGroup;
  constructor(
    row = 0,
    column = 0,
    dataReference = new Range(0, 0, 1, 1),
    dataOrientation = 0,
    type = 0,
    setting = new SparklineSetting(),
  ) {
    this.row = row;
    this.column = column;
    this.reference = dataReference;
    this.orientation = dataOrientation;
    this.owner = new SparklineGroup(type, setting);
    this.owner.add(this);
  }
  private changed(): void {
    this._sheet?._view()?.schedule();
  }
  _reference(input: Range | string): void {
    const ref = sparklineRange(input);
    this.reference = ref.range;
    this.sheetName = ref.sheetName;
  }
  /** Legge o sostituisce l’intervallo di origine (indici da zero), pianificando un ridisegno se associato a un foglio. */
  data(value?: Range): Range | this {
    if (value === undefined) return this.reference;
    this.reference = value;
    this.changed();
    return this;
  }
  /** Seleziona la prima colonna (verticale) o la prima riga (orizzontale) dell’intervallo di origine. */
  dataOrientation(value?: number): number | this {
    if (value === undefined) return this.orientation;
    this.orientation = value;
    this.changed();
    return this;
  }
  /** Memorizza un intervallo di date e attiva il flag dell’asse delle date. La spaziatura proporzionale alle date non è implementata. */
  dateAxisData(value?: Range): Range | undefined | this {
    if (value === undefined) return this.axis;
    this.axis = value;
    this.displayAxis = true;
    this.changed();
    return this;
  }
  /** Memorizza l’orientamento dell’intervallo delle date; non influisce sul renderer attuale. */
  dateAxisOrientation(value?: number): number | this {
    if (value === undefined) return this.axisOrientation;
    this.axisOrientation = value;
    this.changed();
    return this;
  }
  /** Legge o memorizza il flag dell’asse delle date; le etichette delle date e la relativa spaziatura non vengono disegnate. */
  displayDateAxis(value?: boolean): boolean | this {
    if (value === undefined) return this.displayAxis;
    this.displayAxis = value;
    this.changed();
    return this;
  }
  /** Legge o sostituisce il riferimento al gruppo di appartenenza; usa SparklineGroup.add per aggiornare i membri di entrambi i gruppi. */
  group(value?: SparklineGroup): SparklineGroup | this {
    if (value === undefined) return this.owner;
    this.owner = value;
    this.changed();
    return this;
  }
  /** Legge o sostituisce le impostazioni condivise del gruppo, influendo su tutti i suoi membri. */
  setting(value?: SparklineSetting): SparklineSetting | this {
    if (value === undefined) return this.owner.setting;
    this.owner.setting = value;
    this.changed();
    return this;
  }
  /** Legge o modifica il tipo di grafico per l’intero gruppo, pianificando un ridisegno. */
  sparklineType(value?: number): number | this {
    if (value === undefined) return this.owner.sparklineType;
    this.owner.sparklineType = value;
    this.changed();
    return this;
  }
  /** Copia coordinate, origine e impostazioni in una sparkline indipendente con un proprio gruppo. */
  clone(): Sparkline {
    const copy = new Sparkline(
      this.row,
      this.column,
      clone(this.reference),
      this.orientation,
      this.owner.sparklineType,
      this.owner.setting.clone(),
    );
    copy.axis = this.axis && clone(this.axis);
    copy.axisOrientation = this.axisOrientation;
    copy.displayAxis = this.displayAxis;
    copy.sheetName = this.sheetName;
    return copy;
  }
  _values(): (number | null)[] {
    const sheet = this.sheetName
      ? this._sheet?.getParent()?.getSheetFromName(this.sheetName)
      : this._sheet;
    if (!sheet) return [];
    const range = this.reference,
      values: (number | null)[] = [];
    const count = this.orientation === 0 ? range.rowCount : range.colCount;
    for (let i = 0; i < count; i++) {
      const row = range.row + (this.orientation === 0 ? i : 0),
        col = range.col + (this.orientation === 1 ? i : 0);
      if (
        !this.owner.setting.options.displayHidden &&
        (!sheet.getRowVisible(row) || !sheet.getColumnVisible(col))
      )
        continue;
      const value = sheet.getValue(row, col);
      values.push(
        typeof value === 'number' && Number.isFinite(value) ? value : null,
      );
    }
    return values;
  }
  /** Disegna i valori numerici correnti in un rettangolo del canvas espresso in pixel; le celle nascoste sono omesse a meno che displayHidden sia attivo. */
  paintSparkline(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    paintSparkline(
      ctx,
      this._values(),
      this.owner.sparklineType,
      this.owner.setting.options,
      x,
      y,
      w,
      h,
      this.owner.setting.options.minAxisType === 1 ||
        this.owner.setting.options.maxAxisType === 1
        ? this.owner._members
            .flatMap((s) => s._values())
            .filter((n): n is number => n !== null)
        : [],
    );
  }
  /** Serializza le coordinate di origine e destinazione e i metadati opzionali dell’asse delle date; le impostazioni appartengono al gruppo. */
  toJSON(): JsonRecord {
    // Trial key shape/order: `{row, col, data:{row, rowCount, col, colCount[, sheetName]}, orientation}`.
    const data: JsonRecord = {
      row: this.reference.row,
      rowCount: this.reference.rowCount,
      col: this.reference.col,
      colCount: this.reference.colCount,
      ...(this.sheetName ? { sheetName: this.sheetName } : {}),
    };
    const result: JsonRecord = {
      row: this.row,
      col: this.column,
      data,
      orientation: this.orientation,
    };
    if (this.axis) {
      result.dateAxisData = {
        row: this.axis.row,
        col: this.axis.col,
        rowCount: this.axis.rowCount,
        colCount: this.axis.colCount,
        sheetName: null,
      };
      result.dateAxisOrientation = this.axisOrientation;
      result.displayDateAxis = this.displayAxis;
    }
    return result;
  }
  static fromJSON(
    json: JsonRecord,
    type: number,
    setting: SparklineSetting,
  ): Sparkline {
    const data = asRecord(json.data);
    const spark = new Sparkline(
      Number(json.row),
      Number(json.col),
      new Range(
        Number(data.row),
        Number(data.col),
        Number(data.rowCount),
        Number(data.colCount),
      ),
      Number(json.orientation),
      type,
      setting,
    );
    // Preserve the raw sheet name (including absence) from persisted records.
    spark.sheetName = data.sheetName as string | null;
    const axis = asRecord(json.dateAxisData);
    if (axis)
      spark.axis = new Range(
        Number(axis.row),
        Number(axis.col),
        Number(axis.rowCount),
        Number(axis.colCount),
      );
    spark.axisOrientation = Number(json.dateAxisOrientation ?? 1);
    spark.displayAxis = !!json.displayDateAxis;
    return spark;
  }
}
/**
 * Raccolta di sparkline che condividono il tipo di grafico, le impostazioni e, opzionalmente, i limiti degli assi.
 * @example
 * const group = sheet.groupSparkline([firstSparkline, secondSparkline]);
 * group.setting.options.showMarkers = true;
 */
export class SparklineGroup {
  _members: Sparkline[] = [];
  sparklineType = 0;
  setting = new SparklineSetting();
  constructor(type = 0, setting = new SparklineSetting()) {
    this.sparklineType = type;
    this.setting = setting;
  }
  /** Trasferisce una sparkline dal gruppo precedente; un membro già presente non viene aggiunto due volte. */
  add(item: Sparkline): void {
    if (this.contains(item)) return;
    // The no-argument public getter returns the group, not the fluent receiver.
    const oldGroup = item.group() as SparklineGroup;
    if (oldGroup && oldGroup !== this) oldGroup.remove(item);
    this._members.push(item);
    item.group(this);
  }
  /** Rimuove il membro e restituisce una copia dei membri rimasti; l’elemento rimosso conserva il riferimento al gruppo di appartenenza. */
  remove(item: Sparkline): Sparkline[] {
    this._members = this._members.filter((s) => s !== item);
    return [...this._members];
  }
  contains(item: Sparkline): boolean {
    return this._members.includes(item);
  }
  count(): number {
    return this._members.length;
  }
  /** Copia le impostazioni e crea copie indipendenti di tutti i membri. */
  clone(): SparklineGroup {
    const group = new SparklineGroup(this.sparklineType, this.setting.clone());
    this._members.forEach((s) => group.add(s.clone()));
    return group;
  }
  /** Legge l’intervallo di date del primo membro o lo imposta su tutti; la spaziatura per date non è implementata. */
  dateAxisData(value?: Range): unknown {
    if (value === undefined) return this._members[0]?.dateAxisData();
    this._members.forEach((s) => s.dateAxisData(value));
    return this;
  }
  /** Legge l’orientamento del primo membro o aggiorna i metadati delle date di tutti i membri. */
  dateAxisOrientation(value?: number): unknown {
    if (value === undefined) return this._members[0]?.dateAxisOrientation();
    this._members.forEach((s) => s.dateAxisOrientation(value));
    return this;
  }
  toJSON(): JsonRecord {
    return {
      setting: this.setting.toJSON(),
      sparklineType: this.sparklineType,
      sparklines: this._members.map((s) => s.toJSON()),
    };
  }
}
// TASK 101: the declared data properties (`Sparkline.row/column`,
// `SparklineGroup.setting/sparklineType`, `SparklineSetting.options`) get real
// prototype descriptors from our own code (lazy instance-shadowing accessors),
// so the `NotImplemented` fallback no longer has to install throwing stubs.
instanceProperties(SparklineSetting, 'options');
instanceProperties(Sparkline, 'row', 'column');
instanceProperties(SparklineGroup, 'setting', 'sparklineType');
