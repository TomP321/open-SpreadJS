const STUB = Symbol.for('@sheetsmith/NotImplemented');
type Runtime = Record<string | symbol, unknown>;
export function descriptorAt(
  GC: object,
  apiPath: string,
): PropertyDescriptor | undefined {
  let object: unknown = { GC };
  const parts = apiPath.split('.');
  for (let index = 0; index < parts.length; index++) {
    if (object == null) return;
    const descriptor = Object.getOwnPropertyDescriptor(object, parts[index]!);
    if (!descriptor) return;
    if (index === parts.length - 1) return descriptor;
    if (!('value' in descriptor)) return;
    object = descriptor.value;
  }
}
export function implemented(descriptor?: PropertyDescriptor): boolean {
  if (!descriptor) return false;
  // A stored `null` is a value; only a missing value (undefined) or an accessor
  // with no getter means the member is absent, and a stub-marked function is
  // an explicit NotImplemented fallback.
  const value: unknown =
    'value' in descriptor ? descriptor.value : descriptor.get;
  if (value === undefined) return false;
  // Runtime functions may carry the symbol-keyed stub marker, absent from Function's type.
  return !(typeof value === 'function' && (value as unknown as Runtime)[STUB]);
}
export function constructible(value: unknown): boolean {
  if (typeof value !== 'function') return false;
  try {
    Reflect.construct(Object, [], value);
    return true;
  } catch {
    return false;
  }
}
