import { GeneralFormatter } from '../formatter.ts';
import { getFont, parseFontParts, type Style } from '../primitives.ts';
import { serializeValue } from './value-to-json.ts';
import { STYLE_JSON_KEYS } from './style-keys.ts';

export function buildStyleRecord(style: Style): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  // TASK 119: hoisted key list + primitive short-circuit (serializeValue's recursion costs a lot
  // when it runs once per style member per cell in a 1M-cell export).
  for (const key of STYLE_JSON_KEYS) {
    const v = style[key];
    if (
      Object.prototype.propertyIsEnumerable.call(style, key) &&
      v !== undefined
    ) {
      if (v instanceof GeneralFormatter) result[key] = v.formatString();
      else if (v && typeof v === 'object') {
        // Style slots may implement the toJSON protocol without a shared interface.
        const serializable = v as { toJSON?: () => unknown };
        result[key] =
          typeof serializable.toJSON === 'function'
            ? serializable.toJSON()
            : serializeValue(v);
      } else result[key] = v;
    }
  }
  // TASK 138 (battery `e-type-*-commit`, Windows): the trial keeps the typed value's automatic
  // number format in its Style's private `_autoFormatter` slot (measured own keys `_id`,
  // `_autoFormatter`) and serializes it as `autoFormatter`: `{}` for a plain value,
  // `{"formatCached":"0%"}` for a typed `50%`. Loading keeps the round trip (either spelling).
  const autoFormatter = style._autoFormatter ?? style.autoFormatter;
  if (autoFormatter !== undefined)
    result.autoFormatter = serializeValue(autoFormatter);
  // TASK 138 (battery `f-ctrl-b`/`e-type-*-commit`/`e-ctrl-d`, Windows): the trial's style
  // serializer writes the `name` and `fontForColumnWidth` MEMBERS of every style record it emits,
  // whether or not they carry a value (live probe of `toJSON()`: both are own keys whose value is
  // `undefined`, so `JSON.stringify` drops them while an `Object.keys` reader — or any consumer
  // that normalises `undefined` to `null` — sees them). A style with no content at all is still
  // skipped whole (probe: `setStyle(r, c, new Style())` leaves the cell record empty), so the
  // fillers are added only to a non-empty record.
  if (Object.keys(result).length) {
    if (!Object.hasOwn(result, 'name')) result.name = style.name;
    if (!Object.hasOwn(result, 'fontForColumnWidth'))
      result.fontForColumnWidth = style.fontForColumnWidth;
  }
  // TASK 136 (battery key ui-comment-date-copy): when the paste auto-format lives in the
  // AutoFormatter slot the trial serialises it there (`autoFormatter.formatCached`) and writes no
  // top-level `formatter` — ours keeps the runtime formatter for rendering and mirrors the record.
  // The serialized auto-formatter record carries the optional cached format.
  const auto = result.autoFormatter as { formatCached?: string } | undefined;
  if (
    auto &&
    typeof auto === 'object' &&
    auto.formatCached !== undefined &&
    result.formatter === auto.formatCached
  )
    delete result.formatter;
  // Trial (TASK 75 sweep): a serialized cellType carries no `name`/`fontForColumnWidth`
  // null-fillers.
  // TASK 79: `font` is a prototype accessor, so the own-enumerable loop above never sees it —
  // emit the shorthand like the trial's toJSON does whenever the style carries a font
  // (official-model.json's named style keeps both the composed `font` and the parsed parts).
  const shorthand = getFont(style);
  if (shorthand) result.font = serializeValue(shorthand);
  const font = parseFontParts(style.font)?.parts;
  if (font) {
    /* TASK 149 (ex/fc font-style-bold-ok, fc-font-size-abc-ok, official): only a style whose ONLY
     * font information is a shorthand needs its parsed parts materialized on export (the TASK 79
     * named-style rule). When the style already carries own long-hands the shorthand is just their
     * composition — re-parsing it would add members the trial never writes ("Bold" as fontStyle
     * must not materialize a fontWeight; a garbage fontSize "abcpt" must not materialize a
     * fontFamily). */
    const ownLonghand = [
      'fontStyle',
      'fontWeight',
      'fontSize',
      'fontFamily',
    ].some((key) => style[key] !== undefined);
    if (!ownLonghand) {
      if (font.fontStyle !== undefined && result.fontStyle === undefined)
        result.fontStyle = font.fontStyle;
      if (font.fontWeight !== undefined && result.fontWeight === undefined)
        result.fontWeight = font.fontWeight;
      if (font.fontSize !== undefined) result.fontSize ??= font.fontSize;
      if (font.fontFamily !== undefined) result.fontFamily ??= font.fontFamily;
    }
  }
  return result;
}
