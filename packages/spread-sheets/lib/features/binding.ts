/** Dot/bracket paths for cell and record binding, without evaluating source text. */
function parts(path: string): string[] {
  return path
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean);
}
const forbidden = new Set(['__proto__', 'prototype', 'constructor']);
export function getPath(source: unknown, path: string): unknown {
  let value = source;
  // Dynamic binding keys can address properties on any non-nullish value, including primitives.
  for (const part of parts(path)) {
    if (forbidden.has(part) || value == null) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}
export function setPath(source: object, path: string, value: unknown): void {
  const keys = parts(path);
  if (!keys.length || keys.some((key) => forbidden.has(key)))
    throw new Error('Invalid binding path');
  // Project the existing receiver and intermediate objects as indexed records without copying.
  let target = source as Record<string, unknown>;
  // The next receiver is the object just read or created through the binding path.
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!target[key] || typeof target[key] !== 'object')
      target[key] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    target = target[key] as Record<string, unknown>;
  }
  target[keys[keys.length - 1]] = value;
}
/**
 * Incapsula un oggetto per il binding live delle celle tramite percorsi di proprietà separati da punti e
 * indici numerici tra parentesi quadre. Letture e scritture operano sull'oggetto originale.
 * @remarks Parziale: un semplice array non è una sorgente di celle; activeRecordIndex viene
 * memorizzato ma non seleziona un record per getValue o setValue.
 * @example
 * const source = new GC.Spread.Sheets.Bindings.CellBindingSource({ person: { name: 'Ada' } });
 * source.setValue('person.name', 'Grace');
 */
export class CellBindingSource {
  private index: number;
  constructor(
    private source: object,
    activeRecordIndex = 0,
  ) {
    this.index = activeRecordIndex;
  }
  /** Restituisce l'oggetto originale, non una copia. */
  getSource(): object {
    return this.source;
  }
  /** Legge o memorizza l'indice del record; non cambia l'oggetto su cui operano le celle associate. */
  activeRecordIndex(index?: number): number {
    if (index !== undefined) this.index = index;
    return this.index;
  }
  // TASK 132 (trial `t132-e4b`): the documented sources are objects (or Data Manager
  // tables). A plain array answers nothing through cell binding — getValue/setValue
  // are inert for it, like the trial.
  private cellSource(): object | undefined {
    return Array.isArray(this.source) ? undefined : this.source;
  }
  /** Legge un percorso; restituisce undefined per percorsi assenti o bloccati e per sorgenti costituite da semplici array. */
  getValue(path: string): unknown {
    const source = this.cellSource();
    return source === undefined ? undefined : getPath(source, path);
  }
  /**
   * Scrive tramite il percorso, creando oggetti/array mancanti. Ignora le sorgenti costituite da semplici array.
   * @param {string} path - Percorso della proprietà da scrivere.
   * @param {unknown} value - Valore da assegnare.
   * @throws se il percorso non è valido o accede al prototipo.
   */
  setValue(path: string, value: unknown): void {
    const source = this.cellSource();
    if (source) setPath(source, path, value);
  }
}
