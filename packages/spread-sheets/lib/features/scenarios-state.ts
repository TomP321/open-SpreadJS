import { type Workbook } from '../workbook.ts';
import { type IScenario, type RuntimeScenario } from './scenario-types.ts';
import type { ScenarioManager } from './scenarios.ts';

interface ScenarioManagerMembers {
  workbook: Workbook;
  definitions: Set<string>;
  runtime: Map<string, RuntimeScenario>;
  applied: string[];
  base: Map<string, Map<string, unknown>>;
  active: string | null;
  muted: boolean;
  materialize(name: string): RuntimeScenario;
  ensureBase(sheetName: string): Map<string, unknown>;
  publicScenario(scenario: RuntimeScenario): IScenario;
}

export type ScenarioManagerState = Omit<ScenarioManager, never> &
  ScenarioManagerMembers;
