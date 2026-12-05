/**
 * Dependency-graph bookkeeping of the calculation engine: formula
 * install/remove, range/name/table dependency registration, volatility
 * detection, dirty collection and the structural-change ref adjustments.
 * Bodies moved out of `calc/engine.ts` unchanged (`this` renamed to the
 * `engine` parameter); the class keeps thin delegating methods.
 */

export { registerNameDependencies } from './deps-names.ts';
export { isLocalVar } from './deps-local-vars.ts';
export { isVolatileAst } from './deps-volatility.ts';
export { addRangeDependency } from './deps-register-range.ts';
export { registerRef } from './deps-register-ref.ts';
export {
  indexFormula,
  unindexFormula,
  forEachIndexEntry,
} from './deps-formula-index.ts';
export {
  installFormula,
  registerExistingFormula,
  registerStoredFormula,
} from './deps-install.ts';
export { bindCustomFunctions } from './deps-bind-custom.ts';
export { removeFormula } from './deps-remove.ts';
export { collectDirty } from './deps-dirty.ts';
export { moveRange, adjustStructure } from './deps-structure.ts';
export { rebuildFormulas, loadFormulas } from './deps-rebuild.ts';
export { formulasInRange } from './deps-range-query.ts';
export {
  dependentsOf,
  forEachDependent,
  upstreamFormulas,
} from './deps-dependent-query.ts';
export { resolveName } from './deps-resolve-name.ts';
