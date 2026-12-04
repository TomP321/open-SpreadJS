import { type Workbook } from '../workbook.ts';
import { type Worksheet } from '../worksheet.ts';
import { type IScenarioOverrides, type IScenario, type RuntimeScenario } from './scenario-types.ts';
import { scenarioManagerSet, scenarioManagerRemove, scenarioManagerSetActiveScenario, scenarioManagerMaterialize } from './scenario-definition.ts';
import { scenarioManagerApply, scenarioManagerRestore } from './scenario-apply.ts';
import { scenarioManagerGetBaseValues, scenarioManagerCaptureStart, scenarioManagerCaptureEnd, scenarioManagerEnsureBase } from './scenario-capture.ts';
import { scenarioManagerScenariosJSON, scenarioManagerAdditionalJSON, scenarioManagerPublicScenario } from './scenario-json-write.ts';
import { scenarioManagerFromJSON } from './scenario-json-read.ts';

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

  all(): IScenario[] {
    return [...this.runtime.values()].map((scenario) => this.publicScenario(scenario));
  }

  get(name: string): IScenario | undefined {
    const scenario = this.runtime.get(name);
    return scenario ? this.publicScenario(scenario) : undefined;
  }

  getAppliedScenarios(): string[] {
    return [...this.applied];
  }

  getBaseValues(): IScenarioOverrides[] {
    return scenarioManagerGetBaseValues(this);
  }

  set(scenario: IScenario): void {
    scenarioManagerSet(this, scenario);
  }

  apply(name: string): boolean {
    return scenarioManagerApply(this, name);
  }

  restore(name?: string): void {
    scenarioManagerRestore(this, name);
  }

  remove(name?: string): void {
    scenarioManagerRemove(this, name);
  }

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
