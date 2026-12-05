import type { PivotFieldModel } from './engine-model.ts';
/** Item visibility under a label filter (text list or caption condition). */
export function labelFilterAllows(
  filter: PivotFieldModel['labelFilter'],
  itemText: string,
): boolean {
  if (!filter) return true;
  if ('textItem' in filter) {
    const { list, isAll } = filter.textItem;
    if (isAll) return true;
    return list.some((x) => String(x) === itemText);
  }
  // The caption-filter payload is open in the public type; retain its existing unchecked read.
  const condition = filter.condition as { val: unknown[]; operator: number };
  return captionConditionAllows(itemText, condition);
}

function captionConditionAllows(
  text: string,
  condition: { val: unknown[]; operator: number },
): boolean {
  const expected = condition.val?.[0];
  const compare = compareMaybeNumeric(text, expected);
  switch (condition.operator) {
    case 0:
      return compare.eq;
    case 1:
      return !compare.eq;
    case 2:
      return text.startsWith(String(expected ?? ''));
    case 3:
      return !text.startsWith(String(expected ?? ''));
    case 4:
      return text.endsWith(String(expected ?? ''));
    case 5:
      return !text.endsWith(String(expected ?? ''));
    case 6:
      return text.toLowerCase().includes(String(expected ?? '').toLowerCase());
    case 7:
      return !text.toLowerCase().includes(String(expected ?? '').toLowerCase());
    case 8:
      return compare.lt === false && compare.eq === false;
    case 9:
      return compare.eq || compare.gt === false;
    case 10:
      return compare.gt === false && compare.eq === false;
    case 11:
      return compare.eq || compare.lt === false;
    case 12: {
      const [lo, hi] = condition.val ?? [];
      return !(compareNum(text, lo).lt || compareNum(text, hi).gt);
    }
    case 13: {
      const [lo, hi] = condition.val ?? [];
      return compareNum(text, lo).lt || compareNum(text, hi).gt;
    }
    default:
      return true;
  }
}

function isNumLike(x: unknown): boolean {
  return x != null && x !== '' && Number.isFinite(Number(x));
}

function compareMaybeNumeric(text: string, expected: unknown) {
  if (isNumLike(text) && isNumLike(expected)) {
    const a = Number(text),
      b = Number(expected);
    return { eq: a === b, lt: a < b, gt: a > b };
  }
  const a = text.toLowerCase(),
    b = String(expected ?? '').toLowerCase();
  return { eq: a === b, lt: a < b, gt: a > b };
}

function compareNum(text: string, bound: unknown) {
  const r = compareMaybeNumeric(text, bound);
  return r;
}
