import { type Workbook } from '../workbook.ts';
import { type Worksheet } from '../worksheet.ts';
import {
  type IScenarioOverrides,
  type IScenario,
  type RuntimeScenario,
} from './scenario-types.ts';
import {
  scenarioManagerSet,
  scenarioManagerRemove,
  scenarioManagerSetActiveScenario,
  scenarioManagerMaterialize,
} from './scenario-definition.ts';
import {
  scenarioManagerApply,
  scenarioManagerRestore,
} from './scenario-apply.ts';
import {
  scenarioManagerGetBaseValues,
  scenarioManagerCaptureStart,
  scenarioManagerCaptureEnd,
  scenarioManagerEnsureBase,
} from './scenario-capture.ts';
import {
  scenarioManagerScenariosJSON,
  scenarioManagerAdditionalJSON,
  scenarioManagerPublicScenario,
} from './scenario-json-write.ts';
import { scenarioManagerFromJSON } from './scenario-json-read.ts';

/**
 * Override dei valori a livello di workbook per simulazioni what-if, con memorizzazione del valore di base alla prima scrittura.
 * Un solo scenario alla volta può acquisire le scritture dirette dei valori; le scritture delle formule non vengono acquisite.
 * @remarks ScenarioChanging e ScenarioChanged non sono emessi dal manager.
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
  private definitions =
    new Set<string>(); /** Materialized scenarios (activation or JSON load), in creation order. */
  private runtime = new Map<string, RuntimeScenario>();
  private applied: string[] = [];
  /** Base values: sheet name -> A1 ref -> original value (first capture wins). */
  private base = new Map<string, Map<string, unknown>>();
  private active: string | null = null;
  private muted = false;

  constructor(private workbook: Workbook) {}

  /** Restituisce copie degli scenari materializzati in ordine di creazione; le nuove definizioni non attivate sono omesse. */
  all(): IScenario[] {
    return [...this.runtime.values()].map((scenario) =>
      this.publicScenario(scenario),
    );
  }

  /** Restituisce una copia di uno scenario materializzato, oppure undefined. */
  get(name: string): IScenario | undefined {
    const scenario = this.runtime.get(name);
    return scenario ? this.publicScenario(scenario) : undefined;
  }

  /** Restituisce una copia dei nomi applicati o attivati, non solo lo scenario che sta acquisendo i valori. */
  getAppliedScenarios(): string[] {
    return [...this.applied];
  }

  /** Restituisce i valori originali delle celle acquisiti per la prima volta, raggruppati per foglio, con riferimenti A1. Gli scenari sovrapposti condividono la voce di base. */
  getBaseValues(): IScenarioOverrides[] {
    return scenarioManagerGetBaseValues(this);
  }

  /** Registra un nuovo nome (gli override iniziali sono ignorati) oppure sostituisce gli override di uno scenario già materializzato. Non applica i valori. */
  set(scenario: IScenario): void {
    scenarioManagerSet(this, scenario);
  }

  /** Scrive gli override di uno scenario materializzato, conservando i valori di base originali. Restituisce false per le definizioni sconosciute o non attivate. */
  apply(name: string): boolean {
    return scenarioManagerApply(this, name);
  }

  /** Ripristina i valori di base e rimuove lo scenario indicato dalla lista degli applicati; ometti il nome per ripristinare tutti gli scenari applicati. Le definizioni restano. */
  restore(name?: string): void {
    scenarioManagerRestore(this, name);
  }

  /** Rimuove una definizione e il relativo tracciamento dell'applicazione, oppure tutte le definizioni se ometti il nome. Non ripristina i valori del foglio. */
  remove(name?: string): void {
    scenarioManagerRemove(this, name);
  }

  /** Attiva uno scenario noto per l'acquisizione (materializzandolo se necessario); null interrompe l'acquisizione senza ripristinare i valori. Restituisce false se già attivo o sconosciuto. */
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
