import {
  PRINT_INFO_DEFAULTS,
  type PrintInfoPlain,
  type WatermarkItem,
} from './print-options.ts';

export function storePlainField(
  plain: PrintInfoPlain,
  touched: Set<string>,
  name: keyof PrintInfoPlain,
  value: boolean | number | string | WatermarkItem[] | null,
): void {
  const defaultValue = PRINT_INFO_DEFAULTS[name];
  let stored: boolean | number | string | WatermarkItem[] | null;
  switch (true) {
    case typeof defaultValue === 'boolean':
      stored = !!value;
      break;
    case typeof defaultValue === 'string':
      stored = String(value ?? '');
      break;
    case Array.isArray(defaultValue): {
      const items = Array.isArray(value) ? value : [];
      stored = items.map((item: WatermarkItem) => ({
        x: Number(item.x) || 0,
        y: Number(item.y) || 0,
        width: Number(item.width) || 0,
        height: Number(item.height) || 0,
        imageSrc: String(item.imageSrc ?? ''),
        page: String(item.page ?? 'all'),
      }));
      break;
    }
    case name === 'firstPageNumber' && value === null:
      // TASK 146 battery (page-setup/__pageSetup ok, official probe): the trial stores `null` for an
      // auto first page when Page Setup commits — the getter answers null and the JSON carries
      // `"firstPageNumber":null` (page geometry falls back to sequential numbering in `_paginate`).
      stored = null;
      break;
    default:
      /* TASK 144 (battery `fitPageScale`: printInfo `zoomFactor: {}`): the reference keeps a payload it cannot read as a
       * number VERBATIM (the gallery's `{}` lands in the JSON as `{}`, not as NaN or the default). */
      stored = Number.isFinite(Number(value)) ? Number(value) : value;
  }
  // Official (TASK 117 probe): fitPagesWide(0)/fitPagesTall(0) mean "auto"
  // and are normalised to -1 — the getter answers -1 and the value leaves
  // the serialised JSON (it deep-equals the default again).
  if ((name === 'fitPagesTall' || name === 'fitPagesWide') && stored === 0)
    stored = -1;
  // Same-type key/value pair; Object.assign keeps this type-safe without an assertion.
  Object.assign(plain, { [name]: stored });
  // Like the reference: assigning a plain field back to its default value
  // un-dirties it, so it disappears from the serialised output. Only
  // firstPageNumber keeps its assignment (its serialisation baseline is
  // "auto", not the getter's fallback of 1), and arrays always mark.
  if (
    name !== 'firstPageNumber' &&
    name !== 'watermark' &&
    stored === defaultValue
  )
    touched.delete(name);
  else touched.add(name);
}
