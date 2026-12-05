import type { DesignerConfigProviderTheme } from '@mescius/spread-sheets-designer';

// Le configurazioni del tema sono dati annidati con funzioni per gli algoritmi.
// Confronta funzioni e altri oggetti non-dato per identità, non per rappresentazione serializzata.
function equalThemeValue(previous: unknown, next: unknown): boolean {
  if (Object.is(previous, next)) return true;
  if (
    !previous ||
    !next ||
    typeof previous !== 'object' ||
    typeof next !== 'object'
  )
    return false;

  const prototype = Object.getPrototypeOf(previous);
  if (prototype !== Object.getPrototypeOf(next)) return false;
  if (Array.isArray(previous)) {
    if (!Array.isArray(next) || previous.length !== next.length) return false;
  } else if (prototype !== Object.prototype && prototype !== null) {
    return false;
  }

  const keys = Object.keys(previous);
  return (
    keys.length === Object.keys(next).length &&
    keys.every(
      (key) =>
        Object.hasOwn(next, key) &&
        equalThemeValue(Reflect.get(previous, key), Reflect.get(next, key)),
    )
  );
}

/** Confronta i temi effettivi, anche quando i provider annidati ricreano personalizzazioni equivalenti. */
export function sameConsumerTheme(
  previous?: DesignerConfigProviderTheme,
  next?: DesignerConfigProviderTheme,
): boolean {
  return equalThemeValue(previous, next);
}
