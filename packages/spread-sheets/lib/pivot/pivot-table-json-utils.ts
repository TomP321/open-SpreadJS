import { PivotDataType, SubtotalType } from './types.ts';
export function sortTypeName(sortType: number): string {
  switch (sortType) {
    case 1:
      return 'descending';
    case 2:
      return 'manual';
    default:
      return 'ascending';
  }
}

export function capitalize(key: string): string {
  return String(key).replace(
    /^(light|medium|dark)/i,
    (match) => match.charAt(0).toUpperCase() + match.slice(1),
  );
}

export function ooxmlSubtotal(subtotal: SubtotalType | undefined): string {
  switch (subtotal) {
    case SubtotalType.count:
      return 'count';
    case SubtotalType.average:
      return 'average';
    case SubtotalType.max:
      return 'max';
    case SubtotalType.min:
      return 'min';
    case SubtotalType.product:
      return 'product';
    case SubtotalType.countNums:
      return 'countNums';
    case SubtotalType.stdDev:
      return 'stdDev';
    case SubtotalType.stdDevp:
      return 'stdDevp';
    case SubtotalType.varr:
      return 'var';
    case SubtotalType.varp:
      return 'varp';
    default:
      return 'sum';
  }
}

export function entityKind(dataType: PivotDataType): string {
  if (dataType === PivotDataType.number) return 'n';
  if (dataType === PivotDataType.date) return 'd';
  return 's';
}

export function entityValue(dataType: PivotDataType, key: string): unknown {
  if (dataType === PivotDataType.number) return Number(key);
  if (dataType === PivotDataType.date) return usDateFromKey(key);
  return key;
}

export function usDateFromKey(key: string | undefined): unknown {
  if (key === undefined) return undefined;
  const time = Number(key);
  if (!Number.isFinite(time)) return key;
  const date = new Date(time);
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}

export function subtotalFromName(name: unknown): SubtotalType {
  switch (String(name ?? 'sum')) {
    case 'count':
      return SubtotalType.count;
    case 'average':
      return SubtotalType.average;
    case 'max':
      return SubtotalType.max;
    case 'min':
      return SubtotalType.min;
    case 'product':
      return SubtotalType.product;
    case 'countNums':
      return SubtotalType.countNums;
    case 'stdDev':
      return SubtotalType.stdDev;
    case 'stdDevp':
      return SubtotalType.stdDevp;
    case 'var':
      return SubtotalType.varr;
    case 'varp':
      return SubtotalType.varp;
    default:
      return SubtotalType.sum;
  }
}

export function stripFilterKind<T>(filter: unknown): T {
  // Spread the open filter payload unchanged, including extra properties.
  const copy = { ...(filter as Record<string, unknown>) };
  delete copy.kind;
  delete copy.slicerManaged;
  // The caller selects the matching public filter shape; only the internal tags were removed.
  return copy as T;
}
