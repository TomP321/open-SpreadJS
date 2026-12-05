import { object, type JsonRecord } from './json-record.ts';

export function differences(
  actual: unknown,
  expected: unknown,
  path = '$',
): string[] {
  if (Object.is(actual, expected)) return [];
  if (
    actual &&
    expected &&
    typeof actual === 'object' &&
    typeof expected === 'object'
  ) {
    const a = object(actual),
      b = object(expected);
    /* TASK 144: SSJSON is the FILE format — a hole in a live array (`toJSON()` answers
     * `undefined`) serialises to `null` in the file, so against a parsed fixture the two
     * spellings are the SAME member. (The Designer battery compares LIVE objects on both
     * sides and keeps the distinction — there the trial really answers `undefined`.) */
    const read = (o: JsonRecord, key: string): unknown =>
      Array.isArray(o) && !Object.hasOwn(o, key) ? null : o[key];
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((key) =>
      differences(read(a, key), read(b, key), `${path}.${key}`),
    );
  }
  return [`${path}: ${JSON.stringify(actual)} != ${JSON.stringify(expected)}`];
}
