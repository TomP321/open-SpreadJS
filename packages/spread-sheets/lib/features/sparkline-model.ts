import { asRecord } from '../object-access.ts';
import type { Worksheet } from '../worksheet.ts';
import { Range, clone } from '../primitives.ts';
import { SparklineSetting } from './sparkline-setting.ts';
import { sparklineRange } from './sparkline-range.ts';
import { paintSparkline } from './sparkline-paint-classic.ts';
import type { JsonRecord } from '../serialization.ts';
import { instanceProperties } from '../not-implemented.ts';
export class Sparkline {
  row: number; column: number;
  _sheet?: Worksheet;
  private reference: Range;
  private sheetName: string | null = null;
  private orientation: number;
  private axis?: Range;
  private axisOrientation = 1;
  private displayAxis = false;
  private owner: SparklineGroup;
  constructor(row = 0, column = 0, dataReference = new Range(0, 0, 1, 1), dataOrientation = 0, type = 0, setting = new SparklineSetting()) {
    this.row = row; this.column = column; this.reference = dataReference; this.orientation = dataOrientation;
    this.owner = new SparklineGroup(type, setting); this.owner.add(this);
  }
  private changed(): void { this._sheet?._view()?.schedule(); }
  _reference(input: Range | string): void { const ref = sparklineRange(input); this.reference = ref.range; this.sheetName = ref.sheetName; }
  data(value?: Range): Range | this { if (value === undefined) return this.reference; this.reference = value; this.changed(); return this; }
  dataOrientation(value?: number): number | this { if (value === undefined) return this.orientation; this.orientation = value; this.changed(); return this; }
  dateAxisData(value?: Range): Range | undefined | this { if (value === undefined) return this.axis; this.axis = value; this.displayAxis = true; this.changed(); return this; }
  dateAxisOrientation(value?: number): number | this { if (value === undefined) return this.axisOrientation; this.axisOrientation = value; this.changed(); return this; }
  displayDateAxis(value?: boolean): boolean | this { if (value === undefined) return this.displayAxis; this.displayAxis = value; this.changed(); return this; }
  group(value?: SparklineGroup): SparklineGroup | this { if (value === undefined) return this.owner; this.owner = value; this.changed(); return this; }
  setting(value?: SparklineSetting): SparklineSetting | this { if (value === undefined) return this.owner.setting; this.owner.setting = value; this.changed(); return this; }
  sparklineType(value?: number): number | this { if (value === undefined) return this.owner.sparklineType; this.owner.sparklineType = value; this.changed(); return this; }
  clone(): Sparkline { const copy = new Sparkline(this.row, this.column, clone(this.reference), this.orientation, this.owner.sparklineType, this.owner.setting.clone()); copy.axis = this.axis && clone(this.axis); copy.axisOrientation = this.axisOrientation; copy.displayAxis = this.displayAxis; copy.sheetName = this.sheetName; return copy; }
  _values(): (number | null)[] {
    const sheet = this.sheetName ? this._sheet?.getParent()?.getSheetFromName(this.sheetName) : this._sheet;
    if (!sheet) return [];
    const range = this.reference, values: (number | null)[] = [];
    const count = this.orientation === 0 ? range.rowCount : range.colCount;
    for (let i = 0; i < count; i++) { const row = range.row + (this.orientation === 0 ? i : 0), col = range.col + (this.orientation === 1 ? i : 0); if (!this.owner.setting.options.displayHidden && (!sheet.getRowVisible(row) || !sheet.getColumnVisible(col))) continue; const value = sheet.getValue(row, col); values.push(typeof value === 'number' && Number.isFinite(value) ? value : null); }
    return values;
  }
  paintSparkline(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void { paintSparkline(ctx, this._values(), this.owner.sparklineType, this.owner.setting.options, x, y, w, h, this.owner.setting.options.minAxisType === 1 || this.owner.setting.options.maxAxisType === 1 ? this.owner._members.flatMap(s => s._values()).filter((n): n is number => n !== null) : []); }
  toJSON(): JsonRecord {
    // Trial key shape/order: `{row, col, data:{row, rowCount, col, colCount[, sheetName]}, orientation}`.
    const data: JsonRecord = {
      row: this.reference.row, rowCount: this.reference.rowCount,
      col: this.reference.col, colCount: this.reference.colCount,
      ...(this.sheetName ? { sheetName: this.sheetName } : {}),
    };
    const result: JsonRecord = { row: this.row, col: this.column, data, orientation: this.orientation };
    if (this.axis) { result.dateAxisData = { row: this.axis.row, col: this.axis.col, rowCount: this.axis.rowCount, colCount: this.axis.colCount, sheetName: null }; result.dateAxisOrientation = this.axisOrientation; result.displayDateAxis = this.displayAxis; }
    return result;
  }
  static fromJSON(json: JsonRecord, type: number, setting: SparklineSetting): Sparkline {
    const data = asRecord(json.data); const spark = new Sparkline(Number(json.row), Number(json.col), new Range(Number(data.row), Number(data.col), Number(data.rowCount), Number(data.colCount)), Number(json.orientation), type, setting);
    // Preserve the raw sheet name (including absence) from persisted records.
    spark.sheetName = data.sheetName as string | null;
    const axis = asRecord(json.dateAxisData);
    if (axis) spark.axis = new Range(Number(axis.row), Number(axis.col), Number(axis.rowCount), Number(axis.colCount));
    spark.axisOrientation = Number(json.dateAxisOrientation ?? 1); spark.displayAxis = !!json.displayDateAxis; return spark;
  }
}
export class SparklineGroup {
  _members: Sparkline[] = [];
  sparklineType = 0;
  setting = new SparklineSetting();
  constructor(type = 0, setting = new SparklineSetting()) { this.sparklineType = type; this.setting = setting; }
  add(item: Sparkline): void {
    if (this.contains(item)) return;
    // The no-argument public getter returns the group, not the fluent receiver.
    const oldGroup = item.group() as SparklineGroup;
    if (oldGroup && oldGroup !== this) oldGroup.remove(item); this._members.push(item); item.group(this);
  }
  remove(item: Sparkline): Sparkline[] { this._members = this._members.filter(s => s !== item); return [...this._members]; }
  contains(item: Sparkline): boolean { return this._members.includes(item); }
  count(): number { return this._members.length; }
  clone(): SparklineGroup { const group = new SparklineGroup(this.sparklineType, this.setting.clone()); this._members.forEach(s => group.add(s.clone())); return group; }
  dateAxisData(value?: Range): unknown { if (value === undefined) return this._members[0]?.dateAxisData(); this._members.forEach(s => s.dateAxisData(value)); return this; }
  dateAxisOrientation(value?: number): unknown { if (value === undefined) return this._members[0]?.dateAxisOrientation(); this._members.forEach(s => s.dateAxisOrientation(value)); return this; }
  toJSON(): JsonRecord { return { setting: this.setting.toJSON(), sparklineType: this.sparklineType, sparklines: this._members.map(s => s.toJSON()) }; }
}
// TASK 101: the declared data properties (`Sparkline.row/column`,
// `SparklineGroup.setting/sparklineType`, `SparklineSetting.options`) get real
// prototype descriptors from our own code (lazy instance-shadowing accessors),
// so the `NotImplemented` fallback no longer has to install throwing stubs.
instanceProperties(SparklineSetting, 'options');
instanceProperties(Sparkline, 'row', 'column');
instanceProperties(SparklineGroup, 'setting', 'sparklineType');
