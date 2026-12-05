import { type Workbook } from '../workbook.ts';
import type { ScenarioManager } from './scenarios.ts';
import type { ScenarioPanel } from './scenario-panel.ts';

interface ScenarioPanelMembers {
  wb?: Workbook;
  list: HTMLElement;
  emptyElement: HTMLElement;
  badge: HTMLElement;
  deactivateButton: HTMLElement;
  manager(): ScenarioManager | undefined;
  addScenarioFromSelection(): void;
  activeName(): string | undefined;
}

export type ScenarioPanelState = Omit<ScenarioPanel, never> &
  ScenarioPanelMembers;
