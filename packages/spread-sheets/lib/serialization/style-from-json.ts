import { LineBorder, Style } from '../primitives.ts';
import { object } from './json-record.ts';

export function styleFromJSON(value: unknown): Style | string {
  if (typeof value === 'string') return value;
  const record = object(value);
  // TASK 145 (profile `.probe/t145`): `Object.assign(new Style(), record)` writes every member
  // through the prototype stub accessor installed by `instanceProperties`, whose set body is a
  // `defineProperty` — millions of accessor calls per big load (a parsed JSON tree hands one
  // record object per cell to this function). The stub set is exactly the descriptor written
  // here, so storing the own slots directly is behaviour-identical (same key insertion order,
  // same descriptors); only `font` keeps the real accessor, whose setter parses the shorthand
  // and caches the raw value.
  // Object.create installs the Style prototype; the slots are populated dynamically below.
  const style = Object.create(Style.prototype) as Style &
    Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (key === 'font') {
      style.font = record.font;
      continue;
    }
    Object.defineProperty(style, key, {
      value: record[key],
      writable: true,
      enumerable: true,
      configurable: true,
    });
  }
  // TASK 136 (battery key ui-comment-date-copy): an official record carrying the format only in
  // the AutoFormatter slot must still format the cell — mirror it into the runtime formatter.
  // The permissive loaded slot may carry a serialized cached format.
  const auto = style.autoFormatter as { formatCached?: string } | undefined;
  if (
    auto &&
    typeof auto === 'object' &&
    auto.formatCached !== undefined &&
    style.formatter === undefined
  )
    style.formatter = auto.formatCached;
  for (const key of [
    'borderLeft',
    'borderRight',
    'borderTop',
    'borderBottom',
    'diagonalDown',
    'diagonalUp',
  ])
    if (style[key]) {
      const border = object(style[key]);
      // TASK 157 (`.probe/t157/k1k-import.mjs`): the trial materialises every loaded border as a
      // `LineBorder` whose colour is the constructor default `'black'` — reading
      // `getStyle(r, c).borderBottom.color` on a `{"style":1}` record gives `'black'` on the trial.
      // The colour is not written back out: `LineBorder.toJSON` drops the default colour, which is
      // what keeps a gallery border (`{style:1}`) round-tripping unchanged (TASK 111).
      style[key] = new LineBorder(
        String(border.color ?? 'black'),
        Number(border.style ?? 0),
      );
      // This slot has just been populated through the dynamic Style index.
      if (border.level !== undefined)
        (style[key] as LineBorder).level = Number(border.level);
    }
  return style;
}
