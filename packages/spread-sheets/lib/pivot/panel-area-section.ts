import { PivotDataType } from './types.ts';
import { AREAS, ptext, panelText, type PanelField } from './panel-model.ts';
import { el, textNode, gap } from './panel-dom.ts';
import type { PanelState } from './panel-state.ts';

export const panelAreaSection = {
  areasSection(fields: PanelField[]): HTMLElement {
    const section = el('div', 'gc-panel-areas-section');
    section.append(textNode(panelText('drag'), 'gc-panel-areas-title'));
    const areaWrap = el('div', 'gc-panel-field-area');
    for (const area of AREAS) {
      const box = el(
        'div',
        `gc-panel-area-section gc-panel-area-section-${area.key}`,
      );
      const title = el('div', 'gc-panel-area-item-title');
      title.append(
        el('span', `gc-panel-area-icon gc-panel-area-icon-${area.key}`),
        gap(),
      );
      const titleText = el('span', 'gc-panel-area-item-title-text');
      titleText.textContent = ptext(`area.${area.key}`, area.label);
      title.append(titleText);
      const content = el('div', 'gc-panel-area-item-content');
      for (const field of fields
        .filter((field) => field.area === area.area)
        .sort((a, b) => a.index - b.index))
        content.append(this.areaItem(field, area.area));
      content.addEventListener('dragover', (event) => {
        event.preventDefault();
      });
      content.addEventListener('drop', (event) => {
        event.preventDefault();
        const name =
          this.dragging?.name ??
          event.dataTransfer?.getData('text/plain') ??
          '';
        if (!name) return;
        if (this.dragging?.from === -1) {
          const dataType =
            this.fields().find((f) => f.sourceName === name)?.dataType ??
            PivotDataType.string;
          this.placeField(name, dataType, area.area);
        } else this.change(() => this.pivot?.updateField(name, area.area));
        this.dragging = null;
      });
      box.append(title, content);
      areaWrap.append(box);
    }
    // Dropping a field back on the list removes it from its area.
    const defer = el('div', 'gc-panel-defer-layout-update');
    const deferLeft = el('div', 'gc-panel-defer-layout-left-div');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'gc-panel-checkbox gc-panel-defer-layout-input';
    checkbox.checked = this.deferred;
    const label = document.createElement('label');
    label.className = 'gc-panel-defer-layout-label';
    label.append(document.createTextNode(' ' + panelText('defer')));
    deferLeft.append(checkbox, label);
    const update = el('button', 'gc-panel-defer-layout-right-button');
    update.textContent = panelText('update');
    update.disabled = !this.dirty;
    update.addEventListener('click', () => {
      if (!this.deferred) return;
      this.releaseHolds();
      this.render();
    });
    checkbox.addEventListener('change', () => {
      this.deferred = checkbox.checked;
      if (!this.deferred) this.releaseHolds();
      update.disabled = !this.deferred || !this.dirty;
    });
    defer.append(deferLeft, update);
    section.append(areaWrap, defer);
    return section;
  },

  areaItem(field: PanelField, areaType: number): HTMLElement {
    const item = el('div', 'gc-panel-area-item');
    item.title = field.displayName;
    item.dataset.name = field.displayName;
    item.dataset.area = String(areaType);
    item.dataset.index = String(field.index);
    item.draggable = true;
    const label = el('span', 'gc-panel-area-item-label');
    label.textContent = field.displayName;
    item.append(label);
    const dropdown = el(
      'span',
      'gc-panel-area-item-icon gc-panel-field-area-list-item-dropdown',
    );
    dropdown.setAttribute('role', 'button');
    dropdown.setAttribute('aria-haspopup', 'menu');
    dropdown.setAttribute('aria-label', field.displayName);
    item.append(dropdown);
    item.addEventListener('dragstart', (event) => {
      this.dragging = { name: field.sourceName, from: areaType };
      event.dataTransfer?.setData('text/plain', field.sourceName);
    });
    item.addEventListener('dragend', () => {
      this.dragging = null;
    });
    return item;
  },
} satisfies ThisType<PanelState>;
