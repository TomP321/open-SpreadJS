/**
 * Structured (table) reference support for the calculation engine:
 * parsing `[Table1[Column]]` specs, resolving them to concrete areas
 * against the bound worksheet and registering the resulting dependencies.
 * Bodies moved out of `calc/engine.ts` unchanged (`this` renamed to the
 * `engine` parameter); the class keeps thin delegating methods.
 */

export { parseStructuredSpec } from './structured-spec.ts';
export { resolveStructuredAreas } from './structured-areas.ts';
export {
  validateStructured,
  resolveStructured,
} from './structured-resolution.ts';
export {
  registerStructuredDependencies,
  registerTableNameDependencies,
} from './structured-dependencies.ts';
export { DYNAMIC_GATED_NAMES, validate } from './formula-validation.ts';
