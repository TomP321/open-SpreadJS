import { asRecord } from '../object-access.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont, clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import { ItemListBase } from './cell-type-list-base.ts';

/**
 * Disegna pulsanti di testo selezionabili in una riga orizzontale, evidenziando le corrispondenze per etichetta o indice.
 * @remarks Al clic viene scritto un solo valore o etichetta, anche in modalità di selezione multipla;
 * direzione, ritorno a capo, limiti di righe/colonne e allineamento delle etichette non vengono applicati.
 */
export class ButtonList extends ItemListBase {
  override typeName = '13';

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
  /** Spaziatura orizzontale in pixel; quella verticale viene memorizzata ma non applicata. */
  override itemSpacing(value?: JsonRecord): unknown {
    return super.itemSpacing(value);
  }
  /** @remarks Dimensione memorizzata; la larghezza del pulsante viene calcolata dal testo e dal padding. */
  override boxSize(value?: number | string): unknown {
    return super.boxSize(value);
  }
  /** @remarks Allineamento memorizzato ma non applicato dal renderer. */
  override textAlign(value?: number): unknown {
    return super.textAlign(value);
  }
  private extra: JsonRecord = {
    selectedBackColor: 'rgb(227,119,0)',
    selectedForeColor: 'white',
    padding: '5',
    selectionMode: 0,
  };
  selectedBackColor(value?: string): unknown {
    return (
      this.prop('__selectedBackColor', value) ?? this.extra.selectedBackColor
    );
  }
  selectedForeColor(value?: string): unknown {
    return (
      this.prop('__selectedForeColor', value) ?? this.extra.selectedForeColor
    );
  }
  /** Stringa numerica che indica il padding in pixel; per gli altri formati si usano 5 pixel. */
  padding(value?: string): unknown {
    return this.prop('padding', value) ?? this.extra.padding;
  }
  /** @remarks Modalità di selezione memorizzata; al clic il core scrive un solo elemento indipendentemente dalla modalità. */
  selectionMode(value?: number): unknown {
    return this.prop('selectionMode', value);
  }
  /** @remarks Parziale: i colori del testo e dello sfondo scelti e alcune opzioni di layout non vengono serializzati. */
  override toJSON(): JsonRecord {
    const result: JsonRecord = { typeName: this.typeName };
    if (asRecord(this.props.items).length)
      result.items = clone(this.props.items);
    result.itemSpacing = clone(this.props.itemSpacing);
    result.boxSize = this.props.boxSize ?? 0;
    if (this.props.direction) result.direction = this.props.direction;
    if (this.props.maxColumnCount)
      result.maxColumnCount = this.props.maxColumnCount;
    if (this.props.maxRowCount) result.maxRowCount = this.props.maxRowCount;
    if (this.props.padding !== undefined) result.padding = this.props.padding;
    if (this.props.selectionMode)
      result.selectionMode = this.props.selectionMode;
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
    ctx.save();
    ctx.font = canvasFont(style);
    ctx.textBaseline = 'middle';
    const padding = Number(this.padding()) || 5;
    const spacing = Number(asRecord(this.itemSpacing())?.horizontal ?? 5);
    let px = x + 1;
    items.forEach((item, index) => {
      const text = String(asRecord(item)?.text ?? item);
      const active =
        selected.includes(String(text)) || selected.includes(String(index));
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
