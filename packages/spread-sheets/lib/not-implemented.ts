import entriesRaw from './generated/stubs.json';

/** One declared API entry from the generated contract (`stubs.json`). */
interface StubEntry {
  path: string;
  kind: string;
  members: { name: string; kind: string; declarationKind?: string }[];
}
const entries: StubEntry[] = entriesRaw;

export const STUB = Symbol.for('@sheetsmith/NotImplemented');
export function notImplemented(path: string): never {
  throw new Error(`NotImplemented: ${path}`);
}
function fallback(path: string) {
  const fn = function () {
    return notImplemented(path);
  };
  Object.defineProperty(fn, STUB, { value: true });
  return fn;
}
type Container = Record<string, unknown>;

export { instanceProperties, ownMembers } from './not-implemented-members.ts';

/**
 * Adds `NotImplemented` fallbacks for every declared member that our classes do
 * not define. Declared data properties get throwing accessors; own instance
 * fields (constructor parameter properties) shadow them, so real instances keep
 * working while the prototype descriptor still exists for the coverage report.
 */
export function installFallbacks(root: object): void {
  const resolveParent = (parts: string[]) => {
    // Generated API paths index dynamic namespace members, not statically declared properties.
    let parent = root as Container;
    for (const part of parts) {
      if (!Object.hasOwn(parent, part)) parent[part] = {};
      // Each intermediate API path is a namespace or a constructor with nested members.
      parent = parent[part] as Container;
    }
    return parent;
  };
  // Install classes before namespaces: classes may also contain nested namespaces.
  const ordered = [...entries].sort((left, right) => {
    const depthDifference =
      left.path.split('.').length - right.path.split('.').length;
    if (depthDifference) return depthDifference;
    if (left.kind === 'class') return -1;
    return right.kind === 'class' ? 1 : 0;
  });
  for (const entry of ordered) {
    const parts = entry.path.split('.').slice(1);
    const key = parts.pop();
    if (!key) continue;
    const parent = resolveParent(parts);
    if (!Object.hasOwn(parent, key)) {
      if (entry.kind === 'namespace') parent[key] = {};
      else if (entry.kind === 'class' || entry.kind === 'function')
        parent[key] = fallback(entry.path);
      else {
        Object.defineProperty(parent, key, {
          configurable: true,
          enumerable: true,
          get: fallback(entry.path),
          set: fallback(entry.path),
        });
        continue;
      }
    }
    if (entry.kind !== 'class') continue;
    // A class contract entry resolves to a constructor with statics and prototype members.
    const ctor = parent[key] as { prototype: Container } & Container;
    for (const member of entry.members) {
      const target = member.kind === 'static' ? ctor : ctor.prototype;
      if (member.name in target) {
        if (!Object.hasOwn(target, member.name)) {
          let parent: object | null = Object.getPrototypeOf(target);
          while (parent) {
            const descriptor = Object.getOwnPropertyDescriptor(
              parent,
              member.name,
            );
            if (descriptor) {
              const values = [descriptor.value, descriptor.get, descriptor.set];
              if (
                values.some(
                  (value) =>
                    typeof value === 'function' && Reflect.get(value, STUB),
                )
              ) {
                const path = `${entry.path}.${member.name}`;
                if (member.declarationKind === 'MethodDeclaration') {
                  Object.defineProperty(target, member.name, {
                    configurable: true,
                    writable: true,
                    value: fallback(path),
                  });
                } else
                  Object.defineProperty(target, member.name, {
                    configurable: true,
                    enumerable: true,
                    get: fallback(path),
                    set: fallback(path),
                  });
              } else Object.defineProperty(target, member.name, descriptor);
              break;
            }
            parent = Object.getPrototypeOf(parent);
          }
        }
        continue;
      }
      const path = `${entry.path}.${member.name}`;
      if (member.declarationKind === 'MethodDeclaration')
        target[member.name] = fallback(path);
      else
        Object.defineProperty(target, member.name, {
          configurable: true,
          enumerable: true,
          get: fallback(path),
          set: fallback(path),
        });
    }
  }
}
