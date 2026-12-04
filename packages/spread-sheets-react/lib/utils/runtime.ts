export type RecordValue = Record<string, unknown>;
export function unsupported(path: string): never { throw new Error(`NotImplemented: ${path}`); }
export function invoke(target: unknown, name: string, ...args: unknown[]): void {
  // The method name is selected at runtime; the target cannot expose a
  // statically typed string index for the heterogeneous worksheet methods.
  const method = (target as RecordValue)[name];
  if (typeof method !== 'function') unsupported(name);
  // Callability is checked above, but the dynamic name cannot recover the
  // method's parameter types. Forward the original arguments unchanged.
  (method as (...args: unknown[]) => unknown).apply(target, args);
}
