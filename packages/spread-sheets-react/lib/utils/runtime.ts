export type RecordValue = Record<string, unknown>;
export type Runtime = RecordValue & Record<string, (...args: never[]) => unknown>;
export function unsupported(path: string): never { throw new Error(`NotImplemented: ${path}`); }
export function invoke(target: unknown, name: string, ...args: unknown[]): void {
  const method = (target as RecordValue)[name];
  if (typeof method !== 'function') unsupported(name);
  (method as (...args: unknown[]) => unknown).apply(target, args);
}
