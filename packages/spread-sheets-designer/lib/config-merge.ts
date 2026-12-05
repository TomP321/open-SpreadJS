import type { IDesignerConfig } from './types.ts';
import { DefaultConfig } from './config.ts';

function isPlain(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

export function deepClone<T>(value: T): T {
  if (Array.isArray(value)) {
    // Cloning preserves each item and the array shape, but Array.isArray cannot narrow the generic T.
    return value.map((item: unknown) => deepClone(item)) as T;
  }
  if (isPlain(value)) {
    const cloned: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value))
      cloned[key] = deepClone(entry);
    // Reconstructing a plain object retains the original keys/values; TypeScript cannot reconstruct T.
    return cloned as T;
  }
  return value;
}

/** Arrays are replaced as a unit; objects and console maps merge recursively. */
export function mergeConfig(
  base: IDesignerConfig,
  override?: IDesignerConfig | null,
): IDesignerConfig {
  const source = deepClone(base);
  if (!override) return source;
  const assign = (
    target: Record<string, unknown>,
    input: Record<string, unknown>,
  ): void => {
    for (const [key, value] of Object.entries(input)) {
      if (value === undefined) continue;
      const current = target[key];
      if (isPlain(value) && isPlain(current)) assign(current, value);
      else target[key] = deepClone(value);
    }
  };
  // Config interfaces have no string index signature, but merge iterates their actual enumerable keys.
  // Keep the same objects (including custom keys) rather than filtering through the declared interface.
  assign(
    source as Record<string, unknown>,
    override as Record<string, unknown>,
  );
  return source;
}

export function defaultConfigClone(): IDesignerConfig {
  return mergeConfig(DefaultConfig);
}

export function ribbonPanels(
  config: IDesignerConfig,
): import('./types.ts').IRibbonPanel[] {
  if (Array.isArray(config.ribbon)) return config.ribbon;
  return config.ribbon?.panels ?? [];
}
