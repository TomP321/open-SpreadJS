import { Function } from './custom-function.ts';
import { type BuiltinFunction, builtinList, getBuiltin } from './evaluate.ts';

const globalFunctions = new Map<string, Function>();

/**
 * Registra o sostituisce una funzione per tutti i workbook con un nome che non distingue maiuscole e minuscole.
 * @returns {Function} - L'istanza della funzione fornita. Le formule delle celle già analizzate mantengono i binding precedenti fino alla ricostruzione.
 */
export function defineGlobalCustomFunction(
  name: string,
  fn: Function,
): Function {
  globalFunctions.set(name.toUpperCase(), fn);
  return fn;
}

/** TASK 124: the trial's `findGlobalFunction('')` answers with EVERY global
 * function — the built-in ones included — as `Function`-shaped objects
 * carrying `name`/`minArgs`/`maxArgs`. Built-ins get lazily wrapped adapters
 * (same adapter instance per name). `findGlobalFunction(name)` answers with a
 * custom function when registered, otherwise the built-in adapter, otherwise
 * undefined (the trial returns undefined for unknown names too).
 */
const builtinAdapters = new Map<string, Function>();

function builtinAdapter(builtIn: BuiltinFunction): Function {
  let adapter = builtinAdapters.get(builtIn.name);
  if (!adapter) {
    adapter = new Function(builtIn.name, builtIn.min, builtIn.max);
    // The public adapter forwards raw arguments and no evaluator context; the internal
    // builtin signature requires both typed calc arguments and a context.
    adapter.evaluate = (...args: unknown[]) =>
      builtIn.evaluate(args as never, undefined as never);
    builtinAdapters.set(builtIn.name, adapter);
  }
  return adapter;
}

/**
 * Cerca prima una funzione personalizzata, poi un adapter di una funzione integrata, senza distinguere maiuscole e minuscole.
 * In assenza di nome (o con nome vuoto), restituisce entrambi i registri come lista.
 * @returns {Function | Function[] | undefined} - Funzione, lista, o undefined per un nome sconosciuto.
 * @remarks Gli adapter delle funzioni integrate espongono i metadati; le chiamate dirette a evaluate non hanno un contesto di valutazione del foglio.
 */
export function findGlobalFunction(
  name?: string,
): Function | Function[] | undefined {
  if (!name)
    return [...builtinList().map(builtinAdapter), ...globalFunctions.values()];
  const upper = name.toUpperCase();
  return globalFunctions.get(upper) ?? builtinAdapterIfBuiltin(upper);
}

function builtinAdapterIfBuiltin(name: string): Function | undefined {
  const builtIn = getBuiltin(name);
  return builtIn ? builtinAdapter(builtIn) : undefined;
}

/**
 * Rimuove una registrazione personalizzata (senza distinzione tra maiuscole e minuscole) o svuota il registro
 * se non viene fornito un nome. Le funzioni integrate restano; ricostruisci le formule per eliminare i binding in cache.
 */
export function removeGlobalFunction(name?: string): void {
  if (!name) globalFunctions.clear();
  else globalFunctions.delete(name.toUpperCase());
}

export function getGlobalFunction(name: string): Function | undefined {
  return globalFunctions.get(name.toUpperCase());
}
