/**
 * Contratto strutturale per una mappa di valori indicizzati per nome; non espone un registro globale da istanziare.
 * @example
 * const registry: IRegistry = { values: new Map<string, unknown>() };
 */
export interface IRegistry {
  values: Map<string, unknown>;
}
