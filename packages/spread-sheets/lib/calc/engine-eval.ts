/**
 * Evaluation and circular-reference handling of the calculation engine:
 * single-cell evaluation (sync/async), dynamic-array spill placement and
 * cycle finding/solving for iterative calculation.
 * Bodies moved out of `calc/engine.ts` unchanged (`this` renamed to the
 * `engine` parameter); the class keeps thin delegating methods.
 */

export { evaluateFormula } from './eval-dependencies.ts';
export { computeFormula } from './eval-compute.ts';
export {
  evaluateFormulaValue,
  evaluateFormulaAsyncValue,
} from './eval-public.ts';
export { applySpill, clearSpill, spillBlocked } from './eval-spill.ts';
export { applyArrayFormula } from './eval-array-formula.ts';
export { detachSpillCell, getSpillRange } from './eval-spill-ownership.ts';
export { findCycles } from './eval-cycle-membership.ts';
export { solveCircular } from './eval-cycle-solve.ts';
export { calculate } from './eval-calculate.ts';
