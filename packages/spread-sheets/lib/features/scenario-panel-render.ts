import { type IScenario } from './scenarios.ts';
import { stext } from './scenario-panel-ui.ts';
import type { ScenarioPanel } from './scenario-panel.ts';
import { type ScenarioPanelState } from './scenario-panel-state.ts';

export function scenarioPanelRender(receiver: ScenarioPanel): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioPanelState;
  const scenarios: IScenario[] = state.manager()?.all() ?? [];
  const active = state.activeName();
  state.badge.textContent = stext(
    'activateBadge',
    'Activate: {0}',
    active ?? 'undefined',
  );
  if (active) {
    state.badge.classList.add('visible');
    state.badge.title = active;
  } else {
    state.badge.classList.remove('visible');
    state.badge.removeAttribute('title');
  }
  state.deactivateButton.style.visibility = active ? 'visible' : 'hidden';
  state.list.replaceChildren(state.emptyElement);
  state.emptyElement.classList.toggle('visible', scenarios.length === 0);
  for (const scenario of scenarios) {
    const card = document.createElement('div');
    card.className = 'sheetsmith-scenario-card scenario-card';
    card.setAttribute('role', 'listitem');
    const item = document.createElement('div');
    item.className = 'item';
    const itemHeader = document.createElement('div');
    itemHeader.className = 'item-header';
    const expand = document.createElement('div');
    expand.className = 'expand-container';
    const content = document.createElement('div');
    content.className = 'item-header-content';
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = scenario.name;
    const overrides = document.createElement('div');
    overrides.className = 'count';
    overrides.textContent = String(scenario.overrides?.length ?? 0);
    content.append(name, overrides);
    itemHeader.append(expand, content);
    const details = document.createElement('div');
    details.className = 'details';
    for (const override of scenario.overrides ?? []) {
      const row = document.createElement('div');
      row.className = 'detail-row';
      row.textContent =
        override.cells.length === 1
          ? stext(
              'overrideCell',
              '{0}: {1} cell',
              override.sheetName,
              override.cells.length,
            )
          : stext(
              'overrideCells',
              '{0}: {1} cells',
              override.sheetName,
              override.cells.length,
            );
      details.appendChild(row);
    }
    // Trial card footer (probe screenshot): "<n> sheets" / "<n> cells" chips and an
    // "Activate" button; activation goes through the manager (setActiveScenario).
    const footer = document.createElement('div');
    footer.className = 'item-footer';
    const chipSheets = document.createElement('span');
    chipSheets.className = 'chip';
    chipSheets.textContent = stext(
      'sheets',
      '{0} sheets',
      scenario.overrides?.length ?? 0,
    );
    const chipCells = document.createElement('span');
    chipCells.className = 'chip';
    let cellCount = 0;
    for (const override of scenario.overrides ?? [])
      cellCount += override.cells?.length ?? 0;
    chipCells.textContent = stext('cells', '{0} cells', cellCount);
    const activate = document.createElement('button');
    activate.type = 'button';
    activate.className = 'activate';
    activate.textContent = stext('activate', 'Activate');
    activate.addEventListener('click', (event) => {
      event.stopPropagation();
      const manager = state.manager();
      if (manager) {
        manager.setActiveScenario(scenario.name);
        state.refresh();
      }
    });
    footer.append(chipSheets, chipCells, activate);
    item.append(itemHeader, details, footer);
    card.appendChild(item);
    card.addEventListener('click', () => {
      state.manager()?.setActiveScenario(scenario.name);
      state.refresh();
    });
    if (scenario.name === active) card.classList.add('active');
    state.list.appendChild(card);
  }
}
