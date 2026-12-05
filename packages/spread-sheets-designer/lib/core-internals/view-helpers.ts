/* ---------------------------------------------------------- view helpers --- */

/**
 * The one bridge the whole package uses to view a core object through a
 * designer-side interface: the *same runtime object*, typed as `V & T`, so the
 * view's members resolve first while the value stays assignable everywhere the
 * contract type is expected. Never converts values — an identity at runtime.
 */
export function extendView<V extends object, T extends object>(
  value: T,
): V & T {
  // The caller supplies the view of members implemented by the core but omitted from its contract.
  return value as V & T;
}

/** Same object, additionally keyed by any string (settings dialogs, galleries and named styles read and write dynamic keys). */
export function recordView<T extends object>(
  value: T,
): T & Record<string, unknown> {
  // Dynamic keys exist at runtime even when the contract has no index signature.
  return value as T & Record<string, unknown>;
}
