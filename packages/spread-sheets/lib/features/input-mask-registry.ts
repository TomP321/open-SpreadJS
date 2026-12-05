type PatternMap = Map<string, string | null>;
export const patterns: PatternMap = new Map();
/**
 * Legge il registro delle maschere condiviso tra i workbook.
 * @returns {{ name: string; pattern: string }[]} - Nuova lista di nomi e pattern registrati, esclusi i nomi rimossi con null.
 */
export function getNamedPatterns(): { name: string; pattern: string }[] {
  return [...patterns]
    .filter((entry): entry is [string, string] => entry[1] !== null)
    .map(([name, pattern]) => ({ name, pattern }));
}
/**
 * Legge, registra o rimuove un pattern nel registro condiviso delle maschere.
 * @param {string} name - Nome sostituito nei pattern delle maschere non di calendario.
 * @param {string | null | undefined} [pattern] - Omettilo per leggere; passa una stringa per memorizzarla o null per rimuoverla dalla lista.
 * @returns {string | null | void} - Stringa memorizzata, null per un nome rimosso, undefined per un nome sconosciuto o in scrittura.
 * @remarks La registrazione non valida il pattern; chiama validatePattern prima di usarlo.
 */
export function namedPattern(
  name: string,
  pattern?: string | null,
): string | null | void {
  if (pattern === undefined) return patterns.get(name);
  if (pattern === null) patterns.set(name, null);
  else patterns.set(name, pattern);
}
