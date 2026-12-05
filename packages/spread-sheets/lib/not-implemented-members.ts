type Container = Record<string, unknown>;
/**
 * Declared data properties (`CellRange.row`, `Rect.x`, ...) must have a real
 * descriptor on the class prototype: the fallback test and the coverage report
 * read it there. The values themselves live on each instance, exactly like in
 * the trial, so the prototype holds a lazy accessor: the first write (the
 * constructor assignment) stores an own enumerable field on the instance, and
 * every later read and write goes to that field directly.
 */
export function instanceProperties(
  ctor: { prototype: object },
  ...names: string[]
): void {
  for (const name of names) {
    if (Object.hasOwn(ctor.prototype, name)) continue;
    Object.defineProperty(ctor.prototype, name, {
      configurable: true,
      enumerable: false,
      get(this: Container) {
        return undefined;
      },
      set(this: Container, value: unknown) {
        Object.defineProperty(this, name, {
          value,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      },
    });
  }
}
/**
 * Declares the given names as own members of the class by installing the descriptor it
 * inherits (from a base class prototype) directly on the class prototype. Used where the
 * official contract declares the member on the derived class as well (Chart, the slicers,
 * ...): the behaviour is the base implementation, but users introspecting the class see it
 * as its own, exactly like in the reference. Names already own are left untouched.
 */
export function ownMembers(
  ctor: { prototype: object },
  ...names: string[]
): void {
  const target = ctor.prototype;
  for (const name of names) {
    if (Object.hasOwn(target, name)) continue;
    let parent: object | null = Object.getPrototypeOf(target);
    while (parent) {
      const descriptor = Object.getOwnPropertyDescriptor(parent, name);
      if (descriptor) {
        Object.defineProperty(target, name, descriptor);
        break;
      }
      parent = Object.getPrototypeOf(parent);
    }
  }
}
