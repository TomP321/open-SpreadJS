import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont, clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import { ItemListBase } from './cell-type-list-base.ts';

/**
 * Disegna radio button in una riga orizzontale; evidenzia le opzioni corrispondenti a un'etichetta o a un indice a partire da 0.
 * @remarks Al clic viene scritto il valore o l'etichetta di un elemento. Direzione, disposizione a flusso,
 * allineamento delle etichette, spaziatura e limiti di righe/colonne vengono memorizzati ma non applicati dal renderer.
 */
export class RadioButtonList extends ItemListBase {
  override typeName = '11';

  /** Normalizza gli elementi primitivi in record testo/valore e crea una copia superficiale degli oggetti. */
  override items(value?: unknown[]): unknown {
    return super.items(value);
  }
  /** @remarks Direzione memorizzata ma non applicata dal renderer. */
  override direction(value?: number): unknown {
    return super.direction(value);
  }
  /** @remarks Opzione memorizzata ma non usata dal renderer per il ritorno a capo. */
  override isFlowLayout(value?: boolean): unknown {
    return super.isFlowLayout(value);
  }
  /** @remarks Limite di colonne memorizzato ma non applicato dal renderer. */
  override maxColumnCount(value?: number): unknown {
    return super.maxColumnCount(value);
  }
  /** @remarks Limite di righe memorizzato ma non applicato dal renderer. */
  override maxRowCount(value?: number): unknown {
    return super.maxRowCount(value);
  }
  /** @remarks Spaziatura memorizzata; il renderer usa una spaziatura fissa. */
  override itemSpacing(value?: JsonRecord): unknown {
    return super.itemSpacing(value);
  }
  /** Dimensione in pixel; zero usa quella di default. */
  override boxSize(value?: number | string): unknown {
    return super.boxSize(value);
  }
  /** @remarks Allineamento memorizzato ma non applicato dal renderer. */
  override textAlign(value?: number): unknown {
    return super.textAlign(value);
  }
  /** @remarks Parziale: isFlowLayout non viene serializzato. */
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    if (asRecord(this.props.items).length)
      result.items = clone(this.props.items);
    if (this.props.boxSize) result.boxSize = this.props.boxSize;
    if (this.props.direction) result.direction = this.props.direction;
    if (this.props.textAlign !== 2) result.textAlign = this.props.textAlign;
    if (this.props.maxColumnCount)
      result.maxColumnCount = this.props.maxColumnCount;
    if (this.props.maxRowCount) result.maxRowCount = this.props.maxRowCount;
    const spacing = asRecord(this.props.itemSpacing);
    if (spacing && (spacing.horizontal !== 5 || spacing.vertical !== 5))
      result.itemSpacing = clone(spacing);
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
      const checked =
        selected.includes(String(text)) || selected.includes(String(index));
      const cx = px + size / 2,
        cy = top + size / 2;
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
