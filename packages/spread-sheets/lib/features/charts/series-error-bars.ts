import type { JsonRecord } from './types.ts';
import { colorObjectToGetter, userColorToObject } from './tokens.ts';

/** chartSpace `c:errBars` entry -> public ErrorBarItem (idempotent). */
function errBarItemToPublic(eb: JsonRecord): JsonRecord {
  if (eb.errValType === undefined && eb.valueType !== undefined)
    return { ...eb };
  const ln: JsonRecord = eb.spPr?.ln ?? {};
  const out: JsonRecord = {
    type: Number(eb.errBarType ?? 0),
    valueType: Number(eb.errValType ?? 1),
    noEndCap: eb.noEndCap === true,
  };
  if (eb.errValType !== 0 && eb.val !== undefined) out.value = Number(eb.val);
  if (eb.plus?.numRef?.f && eb.minus?.numRef?.f)
    out.custom = {
      positive: String(eb.plus.numRef.f),
      negative: String(eb.minus.numRef.f),
    };
  out.style = {
    color: ln.solidFill ? colorObjectToGetter(ln.solidFill) : 'rgb(89,89,89)',
    transparency: 0,
    width: Number(ln.w ?? 1),
    dashStyle: Number(ln.prstDash ?? 0),
  };
  return out;
}

/** chartSpace `c:errBars[]` -> public ErrorBarItems {vertical, horizontal}. */
export function errBarsToPublic(list: JsonRecord[]): JsonRecord {
  const out: JsonRecord = {};
  for (const eb of list) {
    const pub = errBarItemToPublic(eb);
    if (Number(eb.errDir ?? 1) === 0) out.horizontal = pub;
    else out.vertical = pub;
  }
  return out;
}

/** public ErrorBarItem -> chartSpace `c:errBars` entry. */
function errBarItemToOoxml(item: JsonRecord, dir: number): JsonRecord {
  const o: JsonRecord = {
    errDir: dir,
    errBarType: Number(item.type ?? 0),
    errValType: Number(item.valueType ?? 1),
    noEndCap: !!item.noEndCap,
  };
  if (item.value !== undefined) o.val = Number(item.value);
  const style: JsonRecord = item.style ?? {};
  const ln: JsonRecord = { w: Number(style.width ?? 1) };
  const fill = userColorToObject(style.color);
  if (fill) ln.solidFill = fill;
  if (style.dashStyle) ln.prstDash = Number(style.dashStyle);
  o.spPr = { ln };
  if (Number(item.valueType ?? 1) === 0 && item.custom) {
    const c: JsonRecord = item.custom;
    o.plus = {
      numRef: {
        f: String(c.positive ?? ''),
        numCache: { formatCode: 'General' },
      },
    };
    o.minus = {
      numRef: {
        f: String(c.negative ?? ''),
        numCache: { formatCode: 'General' },
      },
    };
  }
  return o;
}

/** public ErrorBarItems {vertical, horizontal} -> chartSpace `c:errBars[]`. */
export function errBarsToOoxml(items: JsonRecord): JsonRecord[] {
  const arr: JsonRecord[] = [];
  if (items.vertical) arr.push(errBarItemToOoxml(items.vertical, 1));
  if (items.horizontal) arr.push(errBarItemToOoxml(items.horizontal, 0));
  return arr;
}
