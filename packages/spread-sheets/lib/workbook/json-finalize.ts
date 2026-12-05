import { serializeValueShared, type JsonRecord } from '../serialization.ts';
import { designerSerializationMode } from '../serialization-mode.ts';
import type { Workbook } from '../workbook.ts';

export function finalizeWorkbookJSON(
  this: Workbook,
  result: JsonRecord,
  doneTables: Set<object>,
): JsonRecord {
  // A record root remains a record after shared-tree serialization.
  const serialized = serializeValueShared(result, doneTables) as JsonRecord;
  // The trial keeps both scenario keys on every workbook JSON (probe
  // f40sc7-fresh2: `scenarios` present with an undefined value until the
  // manager has materialized scenarios, `scenarioAdditionalInfo` always an
  // object with the applied-scenario flags and the captured base values).
  // The re-delete keeps the trial key order (`scenarios` first).
  delete serialized.scenarioAdditionalInfo;
  serialized.scenarios = this.scenarioManager._scenariosJSON();
  serialized.scenarioAdditionalInfo = this.scenarioManager._additionalJSON();
  /* TASK 144 (battery whole-blob captures + `insertSheet`): the DESIGNER-build trial writes
   * `dataManager.queries: null` and `scenarioAdditionalInfo.activeScenario: null` — null-filled
   * members, not absent keys. The plain build's SAVED files (official-*.json fixtures) have no
   * such members, so this must stay gated on the Designer serialisation mode. */
  if (designerSerializationMode()) {
    if (
      !Object.hasOwn(serialized, 'dataManager') ||
      serialized.dataManager === null ||
      typeof serialized.dataManager !== 'object'
    )
      serialized.dataManager = { queries: null, relationships: [], tables: [] };
    else if (!Object.hasOwn(serialized.dataManager, 'queries'))
      serialized.dataManager = { queries: null, ...serialized.dataManager };
    const scenarioInfo = serialized.scenarioAdditionalInfo;
    if (
      scenarioInfo &&
      typeof scenarioInfo === 'object' &&
      !Object.hasOwn(scenarioInfo, 'activeScenario')
    )
      serialized.scenarioAdditionalInfo = {
        activeScenario: null,
        ...scenarioInfo,
      };
  }
  return serialized;
}
