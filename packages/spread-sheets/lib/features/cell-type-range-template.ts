import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont } from '../primitives.ts';
import type { Worksheet } from '../worksheet.ts';
import { Base } from './cell-type-base.ts';

/**
 * Tipo di cella che mostra il valore di un'altra posizione del foglio.
 * @remarks Viene disegnata solo la cella in alto a sinistra dell'origine (riga e colonna a partire da 0).
 * Le dimensioni richieste dell'intervallo non producono un template di più celle.
 */
export class RangeTemplate extends Base {
  constructor(
    private sheet?: Worksheet,
    private row = 0,
    private col = 0,
    private rowCount = 1,
    private colCount = 1,
  ) {
    super();
    this.typeName = '16';
  }
  override paint(
    ctx: CanvasRenderingContext2D,
    _value: unknown,
    x: number,
    y: number,
    _w: number,
    _h: number,
    style: Style,
  ): void {
    const sheet = this.sheet;
    if (!sheet) return;
    ctx.save();
    ctx.font = canvasFont(style);
    ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
    ctx.textBaseline = 'middle';
    ctx.fillText(
      String(sheet.getValue(this.row, this.col) ?? ''),
      x + 2,
      y + 2,
    );
    ctx.restore();
  }
}
