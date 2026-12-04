import type { DesignerConfigProviderTheme } from '@mescius/spread-sheets-designer';

// Theme configs are nested plain data with algorithm functions. Compare functions
// and other non-data objects by identity, not by their serialized representation.
function equalThemeValue(previous: unknown, next: unknown): boolean {
  if (Object.is(previous, next)) return true;
  if (!previous || !next || typeof previous !== 'object' || typeof next !== 'object') return false;

  const prototype = Object.getPrototypeOf(previous);
  if (prototype !== Object.getPrototypeOf(next)) return false;
  if (Array.isArray(previous)) {
    if (!Array.isArray(next) || previous.length !== next.length) return false;
  } else if (prototype !== Object.prototype && prototype !== null) {
    return false;
  }

  const keys = Object.keys(previous);
  return keys.length === Object.keys(next).length && keys.every(key =>
    Object.hasOwn(next, key) && equalThemeValue(Reflect.get(previous, key), Reflect.get(next, key)),
  );
}

/** Compare effective themes, including equal overrides recreated by nested providers. */
export function sameConsumerTheme(previous?: DesignerConfigProviderTheme, next?: DesignerConfigProviderTheme): boolean {
  return equalThemeValue(previous, next);
}
