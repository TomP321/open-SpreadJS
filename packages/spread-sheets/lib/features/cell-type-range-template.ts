import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont } from '../primitives.ts';
import type { Worksheet } from '../worksheet.ts';
import { Base } from './cell-type-base.ts';

/**
 * Cell type that takes its displayed value from another worksheet location.
 * @remarks Only the top-left source cell is painted (zero-based row and column).
 * The requested range dimensions do not produce a multi-cell template.
 */
export class RangeTemplate extends Base {
  constructor(private sheet?: Worksheet, private row = 0, private col = 0, private rowCount = 1, private colCount = 1) {
    super();
    this.typeName = '16';
  }
  override paint(ctx: CanvasRenderingContext2D, _value: unknown, x: number, y: number, _w: number, _h: number, style: Style): void {
    const sheet = this.sheet;
    if (!sheet) return;
    ctx.save();
    ctx.font = canvasFont(style);
    ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
    ctx.textBaseline = 'middle';
    ctx.fillText(String(sheet.getValue(this.row, this.col) ?? ''), x + 2, y + 2);
    ctx.restore();
  }
}
