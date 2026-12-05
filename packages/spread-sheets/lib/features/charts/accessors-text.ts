import type { JsonRecord } from './types.ts';

export const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

export function firstText(container: JsonRecord | undefined): string {
  return String(container?.p?.[0]?.elements?.[0]?.t ?? '');
}

export function rPrOf(
  container: JsonRecord | undefined,
): JsonRecord | undefined {
  return container?.p?.[0]?.elements?.[0]?.rPr;
}

export function richText(
  space: JsonRecord,
  text: string,
  sz: number | undefined,
  colorObj: JsonRecord,
): JsonRecord {
  const rPr: JsonRecord = {
    latin: { typeface: '+mn-lt' },
    ...(sz === undefined ? {} : { sz }),
    b: false,
    solidFill: clone(colorObj),
  };
  return {
    p: [
      {
        elements: [{ elementType: 0, t: text, rPr }],
        pPr: { defRPr: { ...rPr } },
        endParaRPr: {},
      },
    ],
    bodyPr: {},
    lstStyle: {},
  };
}

export function setTxSize(
  container: JsonRecord | undefined,
  size: number,
): void {
  if (!container?.p?.[0]) return;
  const p = container.p[0];
  if (p.elements?.[0]?.rPr) p.elements[0].rPr.sz = size;
  if (p.pPr?.defRPr) p.pPr.defRPr.sz = size;
}
