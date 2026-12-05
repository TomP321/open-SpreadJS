import { panelText, ptext } from './panel-model.ts';
import { el } from './panel-dom.ts';
import type { PanelState } from './panel-state.ts';

export const panelViewsSection = {
  viewsSection(): HTMLElement {
    const section = el('div', 'gc-panel-views');
    const label = el('span', 'gc-panel-views-label');
    label.textContent = panelText('views');
    section.append(label);
    const content = el('div', 'gc-panel-views-content');
    const collapse = el('div', 'gc-panel-collapse');
    const combo = document.createElement('input');
    combo.type = 'text';
    combo.className = 'gc-panel-view-input';
    combo.readOnly = false;
    const names = this.pivot?.views.all() ?? [];
    combo.value = names.length ? String(names[names.length - 1]!.name) : '';
    combo.addEventListener('click', () => {
      const next = names.map((view) => view.name);
      const index = next.indexOf(combo.value);
      combo.value = next.length ? next[(index + 1) % next.length]! : '';
    });
    collapse.append(combo, el('span', 'gc-panel-view-arrow'));
    const add = document.createElement('input');
    add.type = 'button';
    add.className = 'gc-panel-button gc-panel-add';
    add.value = '\u271a';
    add.title = ptext('addView', 'Add a new view');
    add.addEventListener('click', () => {
      const name = combo.value.trim();
      if (name) {
        this.pivot?.views.add({ name, config: this.pivot.serialize() });
        this.render();
      }
    });
    const apply = document.createElement('input');
    apply.type = 'button';
    apply.className = 'gc-panel-button gc-panel-apply';
    apply.value = '\u2714';
    apply.title = ptext('applyView', 'Apply the view');
    apply.addEventListener('click', () => {
      const name = combo.value.trim();
      if (name && this.pivot?.views.get(name)) {
        this.pivot.views.apply(name);
        this.render();
      }
    });
    // The trial paints Apply (check) left of Add (plus).
    content.append(collapse, apply, add);
    section.append(content);
    return section;
  },
} satisfies ThisType<PanelState>;
