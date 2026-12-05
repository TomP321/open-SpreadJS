import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont, clone } from '../primitives.ts';
import { deserializeValue, type JsonRecord } from '../serialization.ts';
import { Base } from './cell-type-base.ts';

/**
 * Disegna un pulsante nella cella, usando l'etichetta configurata o il valore formattato della cella.
 * @remarks Il core disegna il pulsante ma non invoca un'azione dedicata al clic.
 */
export class Button extends Base {
  override typeName = '6';
  // Trial default margins (task 56 `.probe/t56` scans): a default button in a 130x26 cell at
  // (40,98) paints its 1px frame from x=41..167 and y=99..121, i.e. `margin - 1` inside each edge.
  private props: JsonRecord = {
    marginTop: 2,
    marginRight: 2,
    marginBottom: 2,
    marginLeft: 2,
    text: '',
    buttonBackColor: undefined,
  };
  private prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key];
    this.props[key] = value;
    return this;
  }
  buttonBackColor(value?: string): unknown {
    return this.prop('buttonBackColor', value);
  }
  /** Distanza in pixel dal bordo inferiore della cella (default 2). */
  marginBottom(value?: number): unknown {
    return this.prop('marginBottom', value);
  }
  /** Distanza in pixel dal bordo sinistro della cella (default 2). */
  marginLeft(value?: number): unknown {
    return this.prop('marginLeft', value);
  }
  /** Distanza in pixel dal bordo destro della cella (default 2). */
  marginRight(value?: number): unknown {
    return this.prop('marginRight', value);
  }
  /** Distanza in pixel dal bordo superiore della cella (default 2). */
  marginTop(value?: number): unknown {
    return this.prop('marginTop', value);
  }
  text(value?: string): unknown {
    return this.prop('text', value);
  }
  override fromJSON(settings: unknown): void {
    const json = asRecord(deserializeValue(settings));
    for (const key of [
      'marginRight',
      'marginBottom',
      'marginLeft',
      'marginTop',
      'text',
      'buttonBackColor',
    ])
      if (json[key] !== undefined) this.props[key] = json[key];
  }
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    for (const key of [
      'marginTop',
      'marginRight',
      'marginBottom',
      'marginLeft',
      'text',
      'buttonBackColor',
    ]) {
      const value = this.props[key];
      if (value === undefined || value === '') continue;
      // Trial values (probe f40ct6-registry): an untouched default margin is not serialised.
      if (key.startsWith('margin') && value === 2) continue;
      result[key] = clone(value);
    }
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
    const left = x + Number(this.props.marginLeft ?? 2) - 1,
      top = y + Number(this.props.marginTop ?? 2) - 1;
    const right = x + w - Number(this.props.marginRight ?? 2),
      bottom = y + h - Number(this.props.marginBottom ?? 2);
    ctx.save();
    ctx.fillStyle = resolveColor(
      String(this.props.buttonBackColor ?? '#e7eef7'),
    );
    ctx.fillRect(
      left,
      top,
      Math.max(0, right - left),
      Math.max(0, bottom - top),
    );
    ctx.strokeStyle = '#707070';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      left + 0.5,
      top + 0.5,
      Math.max(0, right - left - 1),
      Math.max(0, bottom - top - 1),
    );
    // Style stores raw formatter values; the virtual format method must receive the original value unchanged.
    const text =
      String(this.props.text ?? '') ||
      this.format(value, (style.formatter as string) ?? 'General');
    ctx.font = canvasFont(style);
    ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, left + 2, (top + bottom) / 2 + 2);
    ctx.restore();
  }
}
