import type { LineBorder } from '../primitives.ts';
import { deserializeValue, serializeValue, object as asRecord, type JsonRecord } from '../serialization.ts';
import { FONT_KEYS, setTableStyleFont, installTableStyleSlots } from './table-style-font.ts';

/**
 * Table style record. The trial's shape (probes f40-tablestyle-shape,
 * f40b/f40c-table-instance): the nine color/border/decoration slots are own
 * instance data properties (`null` when the constructor omits them), while
 * `font`, `fontStyle`, `fontWeight`, `fontSize` and `fontFamily` live on the
 * prototype as accessors backed by hidden per-instance storage — an instance
 * never owns those five keys, even after assignment. The constructor splits a
 * `font` shorthand into weight/size/family (parsed pieces win over explicit
 * arguments, probe: `fontFamily: 'Arial'` loses to the shorthand's `arial`);
 * the `fontStyle` argument is not stored, and `font` serialises last.
 */
export class TableStyle {
  [key: string]: unknown;
  /** @internal Hidden per-instance storage for the five font keys (non-enumerable, probe f40b). */
  declare _fontSlots: Record<string, unknown>;
  constructor(
    backColor?: unknown,
    foreColor?: string,
    font?: string,
    borderLeft?: LineBorder,
    borderTop?: LineBorder,
    borderRight?: LineBorder,
    borderBottom?: LineBorder,
    borderHorizontal?: LineBorder,
    borderVertical?: LineBorder,
    textDecoration?: number,
    fontStyle?: string,
    fontWeight?: string,
    fontSize?: string,
    fontFamily?: string,
  ) {
    Object.defineProperty(this, '_fontSlots', { value: {}, enumerable: false, writable: true, configurable: true });
    this.backColor = backColor ?? null;
    this.foreColor = foreColor ?? null;
    this.borderLeft = borderLeft ?? null;
    this.borderTop = borderTop ?? null;
    this.borderRight = borderRight ?? null;
    this.borderBottom = borderBottom ?? null;
    this.borderHorizontal = borderHorizontal ?? null;
    this.borderVertical = borderVertical ?? null;
    this.textDecoration = textDecoration ?? null;
    setTableStyleFont(this, font, fontWeight, fontSize, fontFamily);
  }
  toJSON(): JsonRecord {
    const record: JsonRecord = {};
    for (const [key, value] of Object.entries(this)) {
      if (key === '_fontSlots') continue;
      if (value === undefined || value === null) continue;
      record[key] = value;
    }
    // The trial's serialiser drops a border colour that is still the default:
    // `JSON.stringify(new GC.Spread.Sheets.LineBorder('black', 1))` is `{"style":1}`.
    for (const key of Object.keys(record)) {
      if (!key.startsWith('border')) continue;
      const border = record[key];
      if (border && typeof border === 'object') {
        const borderRecord = asRecord(border);
        if (String(borderRecord.color ?? '').toLowerCase() === 'black') delete borderRecord.color;
      }
    }
    for (const key of ['fontWeight', 'fontSize', 'fontFamily', 'fontStyle', 'font'] as const) {
      const value = this._fontSlots[key];
      if (value !== undefined && value !== null) record[key] = value;
    }
    // The serializer returns unknown for all inputs; this plain record serializes to a record.
    return serializeValue(record) as JsonRecord;
  }
  fromJSON(data: object): void {
    // TableStyle JSON is an open record, and deserialization preserves its raw slots.
    for (const [key, value] of Object.entries(deserializeValue(data) as JsonRecord)) {
      if (FONT_KEYS.includes(key)) this._fontSlots[key] = value;
      else this[key] = value;
    }
  }
}
installTableStyleSlots(TableStyle);
