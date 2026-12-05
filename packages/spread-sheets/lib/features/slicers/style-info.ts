import type { JsonRecord } from '../../serialization.ts';
import { SLICER_BORDER_KEYS, SlicerBorder } from './style-border.ts';
import { setSlicerStyleFont } from './style-font.ts';

/**
 * Personalizzazione dell'aspetto di una parte dello slicer: colori, font e quattro bordi.
 * Gli oggetti bordo vengono memorizzati come record JSON.
 * @remarks Parziale: larghezza e stile dei bordi e, in generale, i tratti dei singoli lati
 * non vengono applicati dal renderer dello slicer su canvas; i componenti del font e
 * la decorazione del testo restano memorizzati anche dove il renderer usa un font fisso.
 */
export class SlicerStyleInfo {
  private props: JsonRecord = {};
  constructor(
    backColor?: string,
    foreColor?: string,
    font?: string,
    borderLeft?: SlicerBorder,
    borderTop?: SlicerBorder,
    borderRight?: SlicerBorder,
    borderBottom?: SlicerBorder,
    textDecoration?: unknown,
    fontStyle?: string,
    fontWeight?: string,
    fontSize?: string,
    fontFamily?: string,
  ) {
    const set = (key: string, value: unknown): void => {
      if (value === undefined) return;
      this.props[key] = value instanceof SlicerBorder ? value.toJSON() : value;
    };
    set('backColor', backColor);
    set('foreColor', foreColor);
    if (font !== undefined) this.setFont(font);
    set('borderLeft', borderLeft?.toJSON());
    set('borderTop', borderTop?.toJSON());
    set('borderRight', borderRight?.toJSON());
    set('borderBottom', borderBottom?.toJSON());
    set('textDecoration', textDecoration);
    set('fontStyle', fontStyle);
    set('fontWeight', fontWeight);
    set('fontSize', fontSize);
    set('fontFamily', fontFamily);
  }
  private prop<T>(key: string, value?: T): T | this {
    // The raw property bag is shared by typed fluent accessors; preserve the stored value.
    if (value === undefined) return this.props[key] as T;
    this.props[key] = value instanceof SlicerBorder ? value.toJSON() : value;
    return this;
  }
  backColor(value?: string | null): string | null | this {
    return this.prop('backColor', value);
  }
  foreColor(value?: string | null): string | null | this {
    return this.prop('foreColor', value);
  }
  textDecoration(value?: string | null): string | null | this {
    return this.prop('textDecoration', value);
  }
  fontStyle(value?: string | null): string | null | this {
    return this.prop('fontStyle', value);
  }
  fontWeight(value?: string | null): string | null | this {
    return this.prop('fontWeight', value);
  }
  fontSize(value?: string | null): string | null | this {
    return this.prop('fontSize', value);
  }
  fontFamily(value?: string | null): string | null | this {
    return this.prop('fontFamily', value);
  }
  borderLeft(
    value?: SlicerBorder | JsonRecord | null,
  ): SlicerBorder | JsonRecord | null | this {
    return this.prop('borderLeft', value);
  }
  borderTop(
    value?: SlicerBorder | JsonRecord | null,
  ): SlicerBorder | JsonRecord | null | this {
    return this.prop('borderTop', value);
  }
  borderRight(
    value?: SlicerBorder | JsonRecord | null,
  ): SlicerBorder | JsonRecord | null | this {
    return this.prop('borderRight', value);
  }
  borderBottom(
    value?: SlicerBorder | JsonRecord | null,
  ): SlicerBorder | JsonRecord | null | this {
    return this.prop('borderBottom', value);
  }
  /** Legge la stringa font complessiva memorizzata, se presente; altrimenti compone i singoli campi del font. */
  font(value?: string | null): string | null | this {
    if (value === undefined) {
      if (typeof this.props.font === 'string') return this.props.font;
      const parts = [
        this.props.fontStyle ?? 'normal',
        this.props.fontWeight ?? 'normal',
        this.props.fontSize ?? '',
        this.props.fontFamily ?? '',
      ];
      return parts
        .filter((part) => part !== '')
        .join(' ')
        .trim();
    }
    this.setFont(value);
    return this;
  }
  private setFont(font: string | null): void {
    setSlicerStyleFont(this.props, font);
  }
  /** Copia il bordo fornito sui quattro lati. */
  setBorders(border: SlicerBorder): void {
    for (const key of SLICER_BORDER_KEYS) this.props[key] = border.toJSON();
  }
  toJSON(): JsonRecord {
    return { ...this.props };
  }
  fromJSON(json: JsonRecord): void {
    this.props = { ...json };
  }
  raw(): JsonRecord {
    return this.props;
  }
}
