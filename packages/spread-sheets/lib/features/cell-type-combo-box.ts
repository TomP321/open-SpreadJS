import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont, clone } from '../primitives.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { Base } from './cell-type-base.ts';

export class ComboBox extends Base {
  override typeName = '7';
  private props: JsonRecord = {
    items: [],
    editable: true,
    editorValueType: 0,
    itemHeight: 20,
    maxDropDownItems: 20,
    allowFloat: true,
    dataBinding: undefined,
  };
  private prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    this.props[key] = value;
    return this;
  }
  items(items?: unknown[]): unknown {
    if (items === undefined) return this.props.items;
    this.props.items = items.map((item) =>
      item && typeof item === 'object' ? { ...asRecord(item) } : item,
    );
    return this;
  }
  editable(value?: boolean): unknown { return this.prop('editable', value); }
  editorValueType(value?: number): unknown { return this.prop('editorValueType', value); }
  itemHeight(value?: number): unknown { return this.prop('itemHeight', value); }
  maxDropDownItems(value?: number): unknown { return this.prop('maxDropDownItems', value); }
  allowFloat(value?: boolean): unknown { return this.prop('allowFloat', value); }
  dataBinding(value?: JsonRecord): unknown { return this.prop('dataBinding', value); }
  override fromJSON(settings: unknown): void {
    const json = asRecord(deserializeValue(settings));
    for (const key of ['items', 'editable', 'editorValueType', 'itemHeight', 'maxDropDownItems', 'allowFloat', 'dataBinding'])
      if (json[key] !== undefined) this.props[key] = json[key];
  }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    if (this.props.editorValueType) result.editorValueType = this.props.editorValueType;
    if (asRecord(this.props.items).length) result.items = this.props.items;
    if (this.props.editable !== undefined && this.props.editable !== true) result.editable = this.props.editable;
    if (this.props.allowFloat === false) result.allowFloat = false;
    if (this.props.dataBinding) result.dataBinding = clone(this.props.dataBinding);
    if (this.props.itemHeight !== 20) result.itemHeight = this.props.itemHeight;
    if (this.props.maxDropDownItems !== 20) result.maxDropDownItems = this.props.maxDropDownItems;
    return result;
  }
  override paint(
    ctx: CanvasRenderingContext2D,
    value: unknown,
    x: number,
    y: number,
    w: number,
    h: number,
    style: Style,
  ): void {
    const text = this.displayText(value);
    ctx.save();
    ctx.font = canvasFont(style);
    ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(text, x + 1, y + h / 2 - 4);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = '#000000';
    // Trial arrow (task 56): 6 x 5 px, top edge at the row centre - 2, tip pointing down.
    const cy = y + h / 2 - 2;
    const start = x + w - 14;
    ctx.beginPath();
    ctx.moveTo(start, cy - 2);
    ctx.lineTo(start + 6, cy - 2);
    ctx.lineTo(start + 3, cy + 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  displayText(value: unknown): string {
    // The list setter supplies an array; JSON restore also preserves raw items rather than normalizing them.
    const items = this.props.items as unknown[];
    const editorValueType = Number(this.props.editorValueType ?? 0);
    if (editorValueType === 0) return value == null ? '' : String(value);
    if (editorValueType === 1) {
      const index = Number(value);
      const item = items[index];
      return item == null ? '' : String(asRecord(item).text ?? item);
    }
    const item = items.find((candidate) =>
      typeof candidate === 'object' && candidate ? asRecord(candidate).value === value : candidate === value,
    );
    return item == null ? String(value ?? '') : String(asRecord(item).text ?? item);
  }
}
