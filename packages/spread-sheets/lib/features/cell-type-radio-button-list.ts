import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont, clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import { ItemListBase } from './cell-type-list-base.ts';

export class RadioButtonList extends ItemListBase {
  override typeName = '11';

  override items(value?: unknown[]): unknown { return super.items(value); }
  override direction(value?: number): unknown { return super.direction(value); }
  override isFlowLayout(value?: boolean): unknown { return super.isFlowLayout(value); }
  override maxColumnCount(value?: number): unknown { return super.maxColumnCount(value); }
  override maxRowCount(value?: number): unknown { return super.maxRowCount(value); }
  override itemSpacing(value?: JsonRecord): unknown { return super.itemSpacing(value); }
  override boxSize(value?: number | string): unknown { return super.boxSize(value); }
  override textAlign(value?: number): unknown { return super.textAlign(value); }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    if (asRecord(this.props.items).length) result.items = clone(this.props.items);
    if (this.props.boxSize) result.boxSize = this.props.boxSize;
    if (this.props.direction) result.direction = this.props.direction;
    if (this.props.textAlign !== 2) result.textAlign = this.props.textAlign;
    if (this.props.maxColumnCount) result.maxColumnCount = this.props.maxColumnCount;
    if (this.props.maxRowCount) result.maxRowCount = this.props.maxRowCount;
    const spacing = asRecord(this.props.itemSpacing);
    if (spacing && (spacing.horizontal !== 5 || spacing.vertical !== 5)) result.itemSpacing = clone(spacing);
    return result;
  }
  override paint(ctx: CanvasRenderingContext2D, value: unknown, x: number, y: number, w: number, h: number, style: Style): void {
    const selected = this.valueSet(value).map(String);
    // The list setter supplies an array; JSON restore also preserves raw items rather than normalizing them.
    const items = this.props.items as unknown[];
    const size = Number(this.props.boxSize) || 13;
    ctx.save();
    ctx.font = canvasFont(style);
    ctx.textBaseline = 'middle';
    let px = x + 1;
    const top = y + 2;
    items.forEach((item, index) => {
      const text = String(asRecord(item)?.text ?? item);
      const checked = selected.includes(String(text)) || selected.includes(String(index));
      const cx = px + size / 2, cy = top + size / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, size / 2 - 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = resolveColor(String(style.foreColor ?? '#000000'));
      ctx.lineWidth = 1;
      ctx.stroke();
      if (checked) {
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2 - 4, 0, Math.PI * 2);
        ctx.fillStyle = resolveColor(String(style.foreColor ?? '#000000'));
        ctx.fill();
      }
      ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
      ctx.fillText(text, px + size + 4, top + size / 2 + 3);
      px += size + 8 + ctx.measureText(text).width + 16;
    });
    ctx.restore();
  }
}
