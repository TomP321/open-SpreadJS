// Workbook scenarios (`GC.Spread.Sheets.Scenarios.ScenarioManager`).
//
// Trial semantics (probes f40sc2..f40sc8, .probe/report-item5{b-h}.json):
// - `set(scenario)` stores a name definition; the override cells of a new
//   definition are NOT carried over. The scenario becomes visible in
//   `all()/get()/apply()` only after it has been materialized by
//   `setActiveScenario(name)` (activation assigns the GUID `userId` and marks
//   the scenario applied). Updating a materialized scenario through
//   `set(scenario)` (e.g. with the object returned by `get()`) writes its
//   `overrides[].cells` into the stored state.
// - While a scenario is active, subsequent direct cell value writes are
//   captured: the override cell keeps the newest value and the first original
//   value per cell is remembered as a base value (formula edits are not
//   captured — the trial leaves them out of the overrides).
// - `apply(name)` works only on materialized scenarios, stores a base value
//   for every touched cell that has none yet and writes the override values.
// - `restore(name?)` puts the base values back, drops the base entries and
//   removes the scenario from the applied list; the scenario itself stays.
// - The trial does not fire `ScenarioChanging`/`ScenarioChanged` for any of
//   these calls (probe f40sc6-sc-events recorded an empty log); we match.
export type ScenarioOverrideValue =
  string | number | boolean | Date | null | undefined | Record<string, unknown>;

export type ScenarioActionType =
  'add' | 'update' | 'remove' | 'apply' | 'restore' | 'activate' | 'deactivate';

export interface IScenarioOverride {
  ref: string;
  value: ScenarioOverrideValue;
}

export interface IScenarioOverrides {
  sheetName: string;
  comment?: string;
  hidden?: boolean;
  locked?: boolean;
  cells: IScenarioOverride[];
}

export interface IScenario {
  name: string;
  userId?: string;
  overrides: IScenarioOverrides[];
}

export interface RuntimeGroup {
  sheetName: string;
  comment?: string;
  hidden?: boolean;
  locked?: boolean;
  cells: Map<string, ScenarioOverrideValue>;
}

export interface RuntimeScenario {
  name: string;
  userId: string;
  overrides: Map<string, RuntimeGroup>;
}
