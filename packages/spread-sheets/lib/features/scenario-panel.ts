import { type Workbook } from '../workbook.ts';
import { ScenarioManager } from './scenarios.ts';
import {
  findControl as findRegisteredControl,
  registerControl,
  unregisterControl,
} from './controls.ts';
import { stext, hostElement } from './scenario-panel-ui.ts';
import { scenarioPanelAddScenarioFromSelection } from './scenario-panel-selection.ts';
import { scenarioPanelRender } from './scenario-panel-render.ts';
import {
  scenarioPanelPrimary,
  scenarioPanelDeactivate,
  scenarioPanelList,
} from './scenario-panel-layout.ts';

/**
 * Controllo DOM per elencare gli scenari del workbook e avviare le azioni sugli scenari.
 * Passa un elemento contenitore o il suo id e, opzionalmente, un workbook. Aggiorna il pannello dopo
 * modifiche esterne al manager; il pannello non si sottoscrive agli aggiornamenti del manager.
 * @remarks Il badge di attivazione indica il primo scenario applicato, non necessariamente
 * quello che sta acquisendo i valori; l'aggiunta di una nuova definizione non conserva gli override iniziali.
 * @example
 * const panel = new GC.Spread.Sheets.Scenarios.ScenarioPanel(host, workbook);
 * panel.refresh();
 * // Quando rimuovi il controllo:
 * panel.destroy();
 */
export class ScenarioPanel {
  private host: HTMLElement;
  private original: Node[];
  private root: HTMLElement;
  private list: HTMLElement;
  private emptyElement: HTMLElement;
  private badge: HTMLElement;
  private deactivateButton: HTMLElement;
  private addButton: HTMLButtonElement;
  private wb?: Workbook;

  /** Aggiunge il controllo a un contenitore esistente; lancia un'eccezione se l'id fornito non corrisponde a un elemento. */
  constructor(host: HTMLElement | string, workbook?: Workbook | undefined) {
    this.host = hostElement(host);
    this.original = [...this.host.childNodes];
    registerControl(this.host, this);
    const wrapper = document.createElement('div');
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', stext('title', 'Scenarios'));
    const panel = document.createElement('div');
    panel.className = 'sheetsmith-scenario-panel panel-side-panel';

    const { header, titleRow, actionBar, primary, addButton } =
      scenarioPanelPrimary(this);
    this.addButton = addButton;
    const actions = document.createElement('div');
    actions.className = 'action-bar-actions';
    const badge = document.createElement('span');
    badge.className = 'active-badge';
    actionBar.append(primary, actions, badge);
    this.badge = badge;
    const { headerActions, deactivate } = scenarioPanelDeactivate(this);
    this.deactivateButton = deactivate;
    headerActions.appendChild(deactivate);
    header.append(titleRow, actionBar);

    const { scrollable, section, list } = scenarioPanelList();
    this.list = list;
    // The trial keeps a permanent "empty" element in the list, hidden when
    // scenarios exist (probe panels46d/46f: cls "empty visible" vs "empty").
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = stext(
      'empty',
      'No Scenarios defined.\nChoose Add to add scenarios',
    );
    this.emptyElement = empty;
    list.appendChild(empty);
    section.appendChild(list);
    scrollable.appendChild(section);

    panel.append(header, headerActions, scrollable);
    wrapper.appendChild(panel);
    this.root = wrapper;
    this.host.appendChild(wrapper);
    this.render();
    if (workbook) this.attach(workbook);
  }

  private manager(): ScenarioManager | undefined {
    return this.wb?.scenarioManager;
  }

  private activeName(): string | undefined {
    const sm = this.manager();
    try {
      for (const scenario of sm?.all() ?? []) {
        const applied = sm?.getAppliedScenarios?.() ?? [];
        if (applied.includes(scenario.name)) return scenario.name;
      }
    } catch {
      /* ignore */
    }
    return undefined;
  }

  /** Collega il workbook e aggiorna la lista e i controlli. */
  attach(workbook: Workbook): void {
    this.wb = workbook;
    this.addButton.disabled = false;
    this.render();
  }

  /** Scollega il workbook senza rimuovere il DOM già renderizzato. */
  detach(): void {
    this.wb = undefined;
  }

  /** Re-renders the scenario list and the active badge. */
  refresh(): void {
    this.render();
  }

  /** Removes the panel DOM from the host and unregisters the control. */
  destroy(): void {
    this.wb = undefined;
    this.root.remove();
    void this.original;
    unregisterControl(this.host);
  }

  /** Gets the ScenarioPanel for a host element or host element id; null when unknown. */
  static findControl(host: HTMLElement | string): ScenarioPanel | null {
    const element =
      typeof host === 'string' ? document.getElementById(host) : host;
    if (!element) return null;
    const found = findRegisteredControl<ScenarioPanel>(element);
    return found ?? null;
  }

  private addScenarioFromSelection(): void {
    scenarioPanelAddScenarioFromSelection(this);
  }

  private render(): void {
    scenarioPanelRender(this);
  }
}
