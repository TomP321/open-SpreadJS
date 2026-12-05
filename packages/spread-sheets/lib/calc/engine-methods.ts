import {
  engineHostValuesMethods,
  type EngineHostValuesMethods,
} from './engine-host-values.ts';
import {
  engineHostFunctionsMethods,
  type EngineHostFunctionsMethods,
} from './engine-host-functions.ts';
import {
  engineHostOptionsMethods,
  type EngineHostOptionsMethods,
} from './engine-host-options.ts';
import {
  engineHostContextMethods,
  type EngineHostContextMethods,
} from './engine-host-context.ts';
import {
  engineSheetIdentityMethods,
  type EngineSheetIdentityMethods,
} from './engine-sheet-identity.ts';
import {
  engineCompileMethods,
  type EngineCompileMethods,
} from './engine-compile.ts';
import {
  engineFormulaChangeMethods,
  type EngineFormulaChangeMethods,
} from './engine-formula-change.ts';
import {
  engineValueChangeMethods,
  type EngineValueChangeMethods,
} from './engine-value-change.ts';
import {
  engineStructuredOperationsMethods,
  type EngineStructuredOperationsMethods,
} from './engine-structured-operations.ts';
import {
  engineDependencyRegistrationMethods,
  type EngineDependencyRegistrationMethods,
} from './engine-dependency-registration.ts';
import {
  engineExternalReferencesMethods,
  type EngineExternalReferencesMethods,
} from './engine-external-references.ts';
import {
  engineTableDependenciesMethods,
  type EngineTableDependenciesMethods,
} from './engine-table-dependencies.ts';
import {
  engineIndexOperationsMethods,
  type EngineIndexOperationsMethods,
} from './engine-index-operations.ts';
import {
  engineManualModeMethods,
  type EngineManualModeMethods,
} from './engine-manual-mode.ts';
import {
  engineRecalculateMethods,
  type EngineRecalculateMethods,
} from './engine-recalculate.ts';
import {
  engineTopologicalMethods,
  type EngineTopologicalMethods,
} from './engine-topological.ts';
import {
  engineEvaluationOperationsMethods,
  type EngineEvaluationOperationsMethods,
} from './engine-evaluation-operations.ts';
import {
  engineStructureOperationsMethods,
  type EngineStructureOperationsMethods,
} from './engine-structure-operations.ts';
import {
  engineTranslateMethods,
  type EngineTranslateMethods,
} from './engine-translate.ts';
import {
  engineCustomRegistryMethods,
  type EngineCustomRegistryMethods,
} from './engine-custom-registry.ts';
import {
  engineExpressionOperationsMethods,
  type EngineExpressionOperationsMethods,
} from './engine-expression-operations.ts';
import {
  engineIntrospectionOperationsMethods,
  type EngineIntrospectionOperationsMethods,
} from './engine-introspection-operations.ts';
import {
  engineAccessorsMethods,
  type EngineAccessorsMethods,
} from './engine-accessors.ts';

// The type extension mirrors the groups installed on CalcEngine.prototype below.
declare module './engine.ts' {
  interface CalcEngine
    extends
      EngineHostValuesMethods,
      EngineHostFunctionsMethods,
      EngineHostOptionsMethods,
      EngineHostContextMethods,
      EngineSheetIdentityMethods,
      EngineCompileMethods,
      EngineFormulaChangeMethods,
      EngineValueChangeMethods,
      EngineStructuredOperationsMethods,
      EngineDependencyRegistrationMethods,
      EngineExternalReferencesMethods,
      EngineTableDependenciesMethods,
      EngineIndexOperationsMethods,
      EngineManualModeMethods,
      EngineRecalculateMethods,
      EngineTopologicalMethods,
      EngineEvaluationOperationsMethods,
      EngineStructureOperationsMethods,
      EngineTranslateMethods,
      EngineCustomRegistryMethods,
      EngineExpressionOperationsMethods,
      EngineIntrospectionOperationsMethods,
      EngineAccessorsMethods {}
}

/** Install methods/accessors in their original order and with class descriptors. */
export function installEngineMethods(prototype: object): void {
  for (const methods of [
    engineHostValuesMethods,
    engineHostFunctionsMethods,
    engineHostOptionsMethods,
    engineHostContextMethods,
    engineSheetIdentityMethods,
    engineCompileMethods,
    engineFormulaChangeMethods,
    engineValueChangeMethods,
    engineStructuredOperationsMethods,
    engineDependencyRegistrationMethods,
    engineExternalReferencesMethods,
    engineTableDependenciesMethods,
    engineIndexOperationsMethods,
    engineManualModeMethods,
    engineRecalculateMethods,
    engineTopologicalMethods,
    engineEvaluationOperationsMethods,
    engineStructureOperationsMethods,
    engineTranslateMethods,
    engineCustomRegistryMethods,
    engineExpressionOperationsMethods,
    engineIntrospectionOperationsMethods,
    engineAccessorsMethods,
  ]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors))
      descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
