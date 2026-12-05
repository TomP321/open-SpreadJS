export type RecordValue = Record<string, unknown>;
export function unsupported(path: string): never {
  throw new Error(`NotImplemented: ${path}`);
}
export function invoke(
  target: unknown,
  name: string,
  ...args: unknown[]
): void {
  // Il nome del metodo è scelto a runtime; il target non può esporre una
  // firma di indicizzazione stringa statica per i metodi eterogenei del foglio.
  const method = (target as RecordValue)[name];
  if (typeof method !== 'function') unsupported(name);
  // La verifica precedente garantisce che il metodo sia invocabile, ma il nome
  // dinamico non ne ricava i tipi dei parametri. Inoltra gli argomenti invariati.
  (method as (...args: unknown[]) => unknown).apply(target, args);
}
