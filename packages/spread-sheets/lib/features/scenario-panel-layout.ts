import type { ScenarioPanel } from './scenario-panel.ts';
import { type ScenarioPanelState } from './scenario-panel-state.ts';
import { stext, icon } from './scenario-panel-ui.ts';

export function scenarioPanelPrimary(receiver: ScenarioPanel) {
  // The original receiver is registered before constructing the panel; preserve callback dispatch.
  const state = receiver as unknown as ScenarioPanelState;
    const header = document.createElement('div');
    header.className = 'fixed-header';
    const titleRow = document.createElement('div');
    titleRow.className = 'title-row';
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = stext('title', 'Scenarios');
    titleRow.appendChild(title);
    const actionBar = document.createElement('div');
    actionBar.className = 'action-bar';
    const primary = document.createElement('div');
    primary.className = 'primary-actions';
    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = 'opensheets-scenario-action';
    addButton.title = stext('add', 'Add');
    addButton.setAttribute('aria-label', stext('add', 'Add'));
    addButton.disabled = true; // enabled once the panel is attached to a workbook
    addButton.appendChild(icon('add'));
    addButton.addEventListener('click', () => state.addScenarioFromSelection());
    const restoreButton = document.createElement('button');
    restoreButton.type = 'button';
    restoreButton.className = 'opensheets-scenario-action';
    restoreButton.title = stext('restoreAll', 'Restore All');
    restoreButton.setAttribute('aria-label', stext('restoreAll', 'Restore All'));
    restoreButton.appendChild(icon('restore'));
    restoreButton.addEventListener('click', () => { state.manager()?.restore(); state.refresh(); });
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'opensheets-scenario-action';
    deleteButton.title = stext('deleteAll', 'Delete All');
    deleteButton.setAttribute('aria-label', stext('deleteAll', 'Delete All'));
    deleteButton.appendChild(icon('delete'));
    deleteButton.addEventListener('click', () => { state.manager()?.remove(); state.refresh(); });
    primary.append(addButton, restoreButton, deleteButton);
  return { header, titleRow, actionBar, primary, addButton };
}

export function scenarioPanelDeactivate(receiver: ScenarioPanel) {
  // The same receiver is used by the original event callback.
  const state = receiver as unknown as ScenarioPanelState;
    const headerActions = document.createElement('div');
    headerActions.className = 'header-actions';
    const deactivate = document.createElement('button');
    deactivate.type = 'button';
    deactivate.className = 'opensheets-scenario-action';
    deactivate.title = stext('deactivate', 'Deactivate');
    deactivate.setAttribute('aria-label', stext('deactivate', 'Deactivate'));
    deactivate.appendChild(icon('deactivate'));
    deactivate.addEventListener('click', () => { state.manager()?.setActiveScenario(null); state.refresh(); });
  return { headerActions, deactivate };
}

export function scenarioPanelList() {
    const scrollable = document.createElement('div');
    scrollable.className = 'scrollable-container';
    const section = document.createElement('div');
    section.className = 'panel-section scenarios-section';
    const list = document.createElement('div');
    list.className = 'scenario-list';
    list.setAttribute('role', 'list');
  return { scrollable, section, list };
}
