import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont, clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import { ItemListBase } from './cell-type-list-base.ts';

export class ButtonList extends ItemListBase {
  override typeName = '13';

  override items(value?: unknown[]): unknown { return super.items(value); }
  override direction(value?: number): unknown { return super.direction(value); }
  override isFlowLayout(value?: boolean): unknown { return super.isFlowLayout(value); }
  override maxColumnCount(value?: number): unknown { return super.maxColumnCount(value); }
  override maxRowCount(value?: number): unknown { return super.maxRowCount(value); }
  override itemSpacing(value?: JsonRecord): unknown { return super.itemSpacing(value); }
  override boxSize(value?: number | string): unknown { return super.boxSize(value); }
  override textAlign(value?: number): unknown { return super.textAlign(value); }
  private extra: JsonRecord = { selectedBackColor: 'rgb(227,119,0)', selectedForeColor: 'white', padding: '5', selectionMode: 0 };
  selectedBackColor(value?: string): unknown { return this.prop('__selectedBackColor', value) ?? this.extra.selectedBackColor; }
  selectedForeColor(value?: string): unknown { return this.prop('__selectedForeColor', value) ?? this.extra.selectedForeColor; }
  padding(value?: string): unknown { return this.prop('padding', value) ?? this.extra.padding; }
  selectionMode(value?: number): unknown { return this.prop('selectionMode', value); }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    if (asRecord(this.props.items).length) result.items = clone(this.props.items);
    result.itemSpacing = clone(this.props.itemSpacing);
    result.boxSize = this.props.boxSize ?? 0;
    if (this.props.direction) result.direction = this.props.direction;
    if (this.props.maxColumnCount) result.maxColumnCount = this.props.maxColumnCount;
    if (this.props.maxRowCount) result.maxRowCount = this.props.maxRowCount;
    if (this.props.padding !== undefined) result.padding = this.props.padding;
    if (this.props.selectionMode) result.selectionMode = this.props.selectionMode;
    return result;
  }
  override paint(ctx: CanvasRenderingContext2D, value: unknown, x: number, y: number, w: number, h: number, style: Style): void {
    const selected = this.valueSet(value).map(String);
    // The list setter supplies an array; JSON restore also preserves raw items rather than normalizing them.
    const items = this.props.items as unknown[];
    ctx.save();
    ctx.font = canvasFont(style);
    ctx.textBaseline = 'middle';
    const padding = Number(this.padding()) || 5;
    const spacing = Number(asRecord(this.itemSpacing())?.horizontal ?? 5);
    let px = x + 1;
    items.forEach((item, index) => {
      const text = String(asRecord(item)?.text ?? item);
      const active = selected.includes(String(text)) || selected.includes(String(index));
      const width = ctx.measureText(text).width + padding * 2;
      if (active) {
        ctx.fillStyle = resolveColor(String(this.selectedBackColor()));
        ctx.fillRect(px, y + 2, width, h - 3);
        ctx.fillStyle = resolveColor(String(this.selectedForeColor()));
      } else ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
      ctx.textAlign = 'center';
      ctx.fillText(text, px + width / 2, y + h / 2 + 3);
      px += width + spacing;
    });
    ctx.restore();
  }
}
