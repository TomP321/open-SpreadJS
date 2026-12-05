import { object, type JsonRecord } from './json-record.ts';
import { serializeValue } from './value-to-json.ts';
import { deserializeValue } from './value-from-json.ts';

/** Recursively omit option defaults, preserving unknown user options. */
export function optionDifferences(
  options: JsonRecord,
  defaults: JsonRecord,
): JsonRecord {
  const result: JsonRecord = {};
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined) continue;
    if (
      value &&
      defaults[key] &&
      typeof value === 'object' &&
      !Array.isArray(value)
    ) {
      const diff = optionDifferences(object(value), object(defaults[key]));
      if (Object.keys(diff).length) result[key] = diff;
    } else if (JSON.stringify(value) !== JSON.stringify(defaults[key]))
      result[key] = serializeValue(value);
  }
  return result;
}
export function mergeOptions(target: JsonRecord, source: JsonRecord): void {
  for (const [key, value] of Object.entries(source)) {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      target[key] &&
      typeof target[key] === 'object'
    )
      mergeOptions(object(target[key]), object(value));
    else target[key] = deserializeValue(value);
  }
}
