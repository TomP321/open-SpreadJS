import { ttext } from './panel-constants.ts';
import { type PanelState } from './panel-state.ts';

export function renderSummary(this: PanelState): void {
  this.summary.replaceChildren();
  if (!this.sheet || !this.groups().length) return;
  const group =
    this.groups()[Math.min(this.selectedGroup, this.groups().length - 1)]!;
  const header = document.createElement('div');
  header.className = 'gc-table-sheet-summary-header';
  const headerLabel = document.createElement('span');
  headerLabel.className = 'gc-table-sheet-summary-label';
  headerLabel.textContent = group.field;
  const addFunction = document.createElement('span');
  addFunction.className = 'gc-table-sheet-summary-function';
  addFunction.title = ttext('addSummary', 'Add Summary Field');
  const removeAll = document.createElement('span');
  removeAll.className = 'gc-table-sheet-summary-remove';
  removeAll.title = ttext('removeAll', 'Remove All');
  addFunction.addEventListener('click', () => {
    this.summaryDrafts = [...this.summaryDrafts, { formula: '' }];
    this.renderSummary();
  });
  removeAll.addEventListener('click', () => {
    this.summaryDrafts = [];
    this.writeSummaries(group.field, () => []);
    this.renderSummary();
  });
  header.append(headerLabel, addFunction, removeAll);
  this.summary.append(header);

  const committed = group.summaryFields ?? [];
  const summaries = [...committed, ...this.summaryDrafts];
  const list = document.createElement('ul');
  list.className = 'gc-table-sheet-summary-list-container';
  summaries.forEach((summary, summaryIndex) => {
    const item = document.createElement('li');
    item.className = 'gc-table-sheet-summary-item';
    const makeRow = (
      kind: 'formula' | 'caption' | 'slice',
      text: string,
      value: string,
    ): HTMLElement => {
      const row = document.createElement('div');
      row.className = `gc-table-sheet-summary-item-${kind}`;
      const label = document.createElement('span');
      label.className = 'gc-table-sheet-summary-item-label';
      label.textContent = text;
      const input = document.createElement('input');
      input.className = `gc-table-sheet-summary-item-input-${kind}`;
      input.setAttribute('aria-label', text);
      input.tabIndex = -1;
      input.value = value;
      input.addEventListener('change', () =>
        this.commitSummary(group.field, summaryIndex, kind, input.value),
      );
      row.append(label, input);
      return row;
    };
    const formulaRow = makeRow(
      'formula',
      ttext('formula', 'Formula'),
      summary.formula ?? '',
    );
    const removeIcon = document.createElement('span');
    removeIcon.className = 'gc-table-sheet-summary-item-remove-icon';
    removeIcon.title = ttext('remove', 'Remove');
    removeIcon.addEventListener('click', () => {
      if (summaryIndex < committed.length) {
        this.writeSummaries(group.field, (list0) =>
          list0.filter((_, i) => i !== summaryIndex),
        );
      } else {
        this.summaryDrafts = this.summaryDrafts.filter(
          (_, i) => i !== summaryIndex - committed.length,
        );
        this.renderSummary();
      }
    });
    formulaRow.append(removeIcon);
    item.append(
      formulaRow,
      makeRow(
        'caption',
        ttext('caption', 'Caption'),
        String(summary.caption ?? summary.formula ?? ''),
      ),
      makeRow(
        'slice',
        ttext('slice', 'Slice'),
        typeof summary.slice === 'string' ? summary.slice : '',
      ),
    );
    list.append(item);
  });
  this.summary.append(list);
}
