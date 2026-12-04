import { type Workbook } from '../workbook.ts';
import { type Worksheet } from '../worksheet.ts';
import { type IScenarioOverrides, type IScenario, type RuntimeScenario } from './scenario-types.ts';
import { scenarioManagerSet, scenarioManagerRemove, scenarioManagerSetActiveScenario, scenarioManagerMaterialize } from './scenario-definition.ts';
import { scenarioManagerApply, scenarioManagerRestore } from './scenario-apply.ts';
import { scenarioManagerGetBaseValues, scenarioManagerCaptureStart, scenarioManagerCaptureEnd, scenarioManagerEnsureBase } from './scenario-capture.ts';
import { scenarioManagerScenariosJSON, scenarioManagerAdditionalJSON, scenarioManagerPublicScenario } from './scenario-json-write.ts';
import { scenarioManagerFromJSON } from './scenario-json-read.ts';

/**
 * Workbook-level what-if value overrides with first-write base-value tracking.
 * Only one scenario can capture direct value writes at a time; formula writes are not captured.
 * @remarks ScenarioChanging and ScenarioChanged are not emitted by the manager.
 * @example
 * const manager = workbook.scenarioManager;
 * manager.set({ name: 'Alternative', overrides: [] });
 * manager.setActiveScenario('Alternative');
 * workbook.getActiveSheet().setValue(0, 0, 42);
 * manager.setActiveScenario(null);
 * manager.restore('Alternative');
 */
export class ScenarioManager {
  /** Names passed to `set()`; invisible until activated. */
  private definitions = new Set<string>();  /** Materialized scenarios (activation or JSON load), in creation order. */
  private runtime = new Map<string, RuntimeScenario>();
  private applied: string[] = [];
  /** Base values: sheet name -> A1 ref -> original value (first capture wins). */
  private base = new Map<string, Map<string, unknown>>();
  private active: string | null = null;
  private muted = false;

  constructor(private workbook: Workbook) {}

  /** Returns snapshots of materialized scenarios in creation order; new unactivated definitions are omitted. */
  all(): IScenario[] {
    return [...this.runtime.values()].map((scenario) => this.publicScenario(scenario));
  }

  /** Returns a snapshot of a materialized scenario, or undefined. */
  get(name: string): IScenario | undefined {
    const scenario = this.runtime.get(name);
    return scenario ? this.publicScenario(scenario) : undefined;
  }

  /** Returns a copy of the names applied or activated, not just the current capture target. */
  getAppliedScenarios(): string[] {
    return [...this.applied];
  }

  /** Returns first-captured original cell values grouped by sheet, with A1 references. Overlapping scenarios share the base entry. */
  getBaseValues(): IScenarioOverrides[] {
    return scenarioManagerGetBaseValues(this);
  }

  /** Registers a new name (initial overrides are ignored), or replaces overrides of an already materialized scenario. Does not apply the values. */
  set(scenario: IScenario): void {
    scenarioManagerSet(this, scenario);
  }

  /** Writes overrides from a materialized scenario, retaining original base values. Returns false for unknown or unactivated definitions. */
  apply(name: string): boolean {
    return scenarioManagerApply(this, name);
  }

  /** Writes back base values and removes the named scenario from the applied list; omit the name to restore all applied scenarios. Definitions survive. */
  restore(name?: string): void {
    scenarioManagerRestore(this, name);
  }

  /** Removes a definition and its applied tracking, or all definitions when omitted. Does not restore worksheet values. */
  remove(name?: string): void {
    scenarioManagerRemove(this, name);
  }

  /** Activates a known name for capture (materializing it if needed); null stops capture without restoring values. Returns false if already active or unknown. */
  setActiveScenario(name: string | null): boolean {
    return scenarioManagerSetActiveScenario(this, name);
  }

  // --- capture hooks (workbook value path) ------------------------------------
  /** Records the pre-write base value for the active scenario; `true` when a write follows. */
  _captureStart(sheet: Worksheet, row: number, col: number): boolean {
    return scenarioManagerCaptureStart(this, sheet, row, col);
  }

  /** Stores the post-write value as the active scenario's override. */
  _captureEnd(sheet: Worksheet, row: number, col: number): void {
    scenarioManagerCaptureEnd(this, sheet, row, col);
  }

  _activeScenario(): string | null {
    return this.active;
  }

  // --- serialization -----------------------------------------------------------
  /** `wb.toJSON().scenarios`: object keyed by scenario name (undefined when none). */
  _scenariosJSON(): Record<string, unknown> | undefined {
    return scenarioManagerScenariosJSON(this);
  }

  /** `wb.toJSON().scenarioAdditionalInfo` (trial always writes this object). */
  _additionalJSON(): Record<string, unknown> {
    return scenarioManagerAdditionalJSON(this);
  }

  _fromJSON(scenarios: unknown, additional: unknown): void {
    scenarioManagerFromJSON(this, scenarios, additional);
  }

  private materialize(name: string): RuntimeScenario {
    return scenarioManagerMaterialize(this, name);
  }

  private ensureBase(sheetName: string): Map<string, unknown> {
    return scenarioManagerEnsureBase(this, sheetName);
  }

  private publicScenario(scenario: RuntimeScenario): IScenario {
    return scenarioManagerPublicScenario(scenario);
  }
}

export type { ScenarioOverrideValue } from './scenario-types.ts';

export type { ScenarioActionType } from './scenario-types.ts';

export type { IScenarioOverride } from './scenario-types.ts';

export type { IScenarioOverrides } from './scenario-types.ts';

export type { IScenario } from './scenario-types.ts';

export { scenarioRef } from './scenario-address.ts';
