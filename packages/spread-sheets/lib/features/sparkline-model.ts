import { asRecord } from '../object-access.ts';
import type { Worksheet } from '../worksheet.ts';
import { Range, clone } from '../primitives.ts';
import { SparklineSetting } from './sparkline-setting.ts';
import { sparklineRange } from './sparkline-range.ts';
import { paintSparkline } from './sparkline-paint-classic.ts';
import type { JsonRecord } from '../serialization.ts';
import { instanceProperties } from '../not-implemented.ts';
/**
 * Cell-anchored miniature chart backed by a live worksheet range. Use Worksheet.setSparkline to attach it.
 * @example
 * const spark = sheet.setSparkline(3, 0, new Range(0, 0, 3, 1), 0, 0);
 * spark.sparklineType(1);
 */
export class Sparkline {
  /** Zero-based destination coordinates; changing these fields does not move the worksheet storage key. */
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
  /** Get or replace the source range (zero-based), scheduling a repaint on an attached sheet. */
  data(value?: Range): Range | this { if (value === undefined) return this.reference; this.reference = value; this.changed(); return this; }
  /** Select the first column (vertical) or first row (horizontal) of the source range. */
  dataOrientation(value?: number): number | this { if (value === undefined) return this.orientation; this.orientation = value; this.changed(); return this; }
  /** Store a date range and enable the date-axis flag. Date-proportional spacing is not implemented. */
  dateAxisData(value?: Range): Range | undefined | this { if (value === undefined) return this.axis; this.axis = value; this.displayAxis = true; this.changed(); return this; }
  /** Store the date range orientation; it does not affect the current painter. */
  dateAxisOrientation(value?: number): number | this { if (value === undefined) return this.axisOrientation; this.axisOrientation = value; this.changed(); return this; }
  /** Read or store the date-axis flag; actual date labels and spacing are not rendered. */
  displayDateAxis(value?: boolean): boolean | this { if (value === undefined) return this.displayAxis; this.displayAxis = value; this.changed(); return this; }
  /** Get or replace the owner reference; use SparklineGroup.add to update both groups’ membership. */
  group(value?: SparklineGroup): SparklineGroup | this { if (value === undefined) return this.owner; this.owner = value; this.changed(); return this; }
  /** Read or replace the shared group settings, affecting all members of the group. */
  setting(value?: SparklineSetting): SparklineSetting | this { if (value === undefined) return this.owner.setting; this.owner.setting = value; this.changed(); return this; }
  /** Read or change the chart type for the whole group, scheduling a repaint. */
  sparklineType(value?: number): number | this { if (value === undefined) return this.owner.sparklineType; this.owner.sparklineType = value; this.changed(); return this; }
  /** Copy coordinates, source and settings into a detached sparkline with its own group. */
  clone(): Sparkline { const copy = new Sparkline(this.row, this.column, clone(this.reference), this.orientation, this.owner.sparklineType, this.owner.setting.clone()); copy.axis = this.axis && clone(this.axis); copy.axisOrientation = this.axisOrientation; copy.displayAxis = this.displayAxis; copy.sheetName = this.sheetName; return copy; }
  _values(): (number | null)[] {
    const sheet = this.sheetName ? this._sheet?.getParent()?.getSheetFromName(this.sheetName) : this._sheet;
    if (!sheet) return [];
    const range = this.reference, values: (number | null)[] = [];
    const count = this.orientation === 0 ? range.rowCount : range.colCount;
    for (let i = 0; i < count; i++) { const row = range.row + (this.orientation === 0 ? i : 0), col = range.col + (this.orientation === 1 ? i : 0); if (!this.owner.setting.options.displayHidden && (!sheet.getRowVisible(row) || !sheet.getColumnVisible(col))) continue; const value = sheet.getValue(row, col); values.push(typeof value === 'number' && Number.isFinite(value) ? value : null); }
    return values;
  }
  /** Draw live numeric values in a canvas rectangle in pixels; hidden cells are omitted unless displayHidden is enabled. */
  paintSparkline(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void { paintSparkline(ctx, this._values(), this.owner.sparklineType, this.owner.setting.options, x, y, w, h, this.owner.setting.options.minAxisType === 1 || this.owner.setting.options.maxAxisType === 1 ? this.owner._members.flatMap(s => s._values()).filter((n): n is number => n !== null) : []); }
  /** Serialize source and destination coordinates and optional date-axis metadata; the group owns the settings. */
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
/**
 * Collection of sparklines sharing chart type, settings and optionally axis bounds.
 * @example
 * const group = sheet.groupSparkline([firstSparkline, secondSparkline]);
 * group.setting.options.showMarkers = true;
 */
export class SparklineGroup {
  _members: Sparkline[] = [];
  sparklineType = 0;
  setting = new SparklineSetting();
  constructor(type = 0, setting = new SparklineSetting()) { this.sparklineType = type; this.setting = setting; }
  /** Transfer a sparkline from its previous group; an existing member is not added twice. */
  add(item: Sparkline): void {
    if (this.contains(item)) return;
    // The no-argument public getter returns the group, not the fluent receiver.
    const oldGroup = item.group() as SparklineGroup;
    if (oldGroup && oldGroup !== this) oldGroup.remove(item); this._members.push(item); item.group(this);
  }
  /** Remove the member and return a copy of the survivors; the removed item retains its owner reference. */
  remove(item: Sparkline): Sparkline[] { this._members = this._members.filter(s => s !== item); return [...this._members]; }
  contains(item: Sparkline): boolean { return this._members.includes(item); }
  count(): number { return this._members.length; }
  /** Copy settings and detached copies of all members. */
  clone(): SparklineGroup { const group = new SparklineGroup(this.sparklineType, this.setting.clone()); this._members.forEach(s => group.add(s.clone())); return group; }
  /** Get the first member’s date range or set it on every member; date spacing is not implemented. */
  dateAxisData(value?: Range): unknown { if (value === undefined) return this._members[0]?.dateAxisData(); this._members.forEach(s => s.dateAxisData(value)); return this; }
  /** Read the first member’s orientation or update every member’s date metadata. */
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
