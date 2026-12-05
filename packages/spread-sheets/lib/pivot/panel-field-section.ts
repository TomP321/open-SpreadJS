import { panelText, type PanelField } from './panel-model.ts';
import { el, textNode, gap, labelSpan } from './panel-dom.ts';
import type { PanelState } from './panel-state.ts';

export const panelFieldSection = {
  fieldsSection(fields: PanelField[]): HTMLElement {
    const section = el('div', 'gc-panel-fields-section');
    section.append(textNode(panelText('choose'), 'gc-panel-fields-title'));
    const box = el('div', 'gc-panel-search-box');
    const fieldsList = el('div', 'gc-panel-all-field');
    /* TASK 116 (DOM parity with the trial): the field rows are `li.gc-panel-all-field-item`
     * inside a bare <ul> within `.gc-panel-all-field` (the trial's users style/drag against
     * these elements). */
    const fieldRows = el('ul', 'gc-panel-all-field-rows');
    fieldsList.append(fieldRows);
    fieldsList.addEventListener('dragover', (event) => {
      if (this.dragging && this.dragging.from !== -1) event.preventDefault();
    });
    fieldsList.addEventListener('drop', (event) => {
      if (!this.dragging || this.dragging.from === -1) return;
      event.preventDefault();
      // -1 is the runtime remove-field sentinel outside the public area enum.
      this.change(() =>
        this.pivot?.updateField(this.dragging!.name, -1 as never),
      );
      this.dragging = null;
    });
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'gc-panel-search-input';
    input.placeholder = panelText('search');
    input.value = this.search;
    input.addEventListener('input', () => {
      this.search = input.value;
      this.refreshFieldList(section, fields);
    });
    box.append(
      input,
      el('span', 'gc-panel-search-icon'),
      el('span', 'gc-panel-search-clear'),
    );
    section.append(box);
    for (const field of fields) fieldRows.append(this.fieldItem(field));
    section.append(fieldsList);
    section.append(
      textNode(panelText('noMatches'), 'gc-panel-all-field-no-matches'),
    );
    this.refreshFieldList(section, fields);
    return section;
  },

  fieldItem(field: PanelField): HTMLElement {
    const item = el('li', 'gc-panel-all-field-item');
    /* TASK 109 (trial's PivotTable Fields tree): the tree lists the data-source COLUMN names
     * ("Region", "Q1") — the auto-summarised name ("Sum of Q1") appears only on the drop-area
     * chip. `data-displayname` keeps the pivot field name for the chevron menu lookup. */
    item.title = field.sourceName;
    item.dataset.name = field.sourceName;
    item.dataset.sourcename = field.sourceName;
    item.dataset.displayname = field.displayName;
    item.draggable = true;
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.className = 'gc-panel-all-field-checkbox gc-panel-checkbox';
    check.checked = field.area !== -1;
    check.addEventListener('change', () => {
      if (check.checked) this.placeField(field.sourceName, field.dataType);
      // The runtime accepts -1 to remove the field despite the declared enum.
      else
        this.change(() =>
          this.pivot?.updateField(field.sourceName, -1 as never),
        );
    });
    item.append(
      check,
      gap(),
      labelSpan(
        field.treeName,
        field.area !== -1
          ? 'gc-panel-all-field-checked'
          : 'gc-panel-all-field-unchecked',
      ),
      gap(),
      el('span', 'gc-panel-field-dropdown'),
    );
    item.addEventListener('dragstart', (event) => {
      this.dragging = { name: field.sourceName, from: -1 };
      event.dataTransfer?.setData('text/plain', field.sourceName);
    });
    item.addEventListener('dragend', () => {
      this.dragging = null;
    });
    return item;
  },

  refreshFieldList(section: HTMLElement, fields: PanelField[]): void {
    const list = section.querySelector('.gc-panel-all-field-rows');
    if (!list) return;
    const needle = this.search.trim().toLowerCase();
    let visible = 0;
    fields.forEach((field, index) => {
      // The list is populated above with the HTML elements produced by fieldItem.
      const item = list.children[index] as HTMLElement | undefined;
      if (!item) return;
      const matches =
        !needle ||
        field.displayName.toLowerCase().includes(needle) ||
        field.sourceName.toLowerCase().includes(needle);
      item.style.display = matches ? '' : 'none';
      if (matches) visible++;
    });
    const none = section.querySelector<HTMLElement>(
      '.gc-panel-all-field-no-matches',
    );
    if (none) none.style.display = visible ? 'none' : '';
  },
} satisfies ThisType<PanelState>;
