import { ttext } from './panel-constants.ts';
import { type PanelState } from './panel-state.ts';

export function build(this: PanelState): void {
  this.host.replaceChildren();
  this.root = document.createElement('div');
  this.root.className = 'gc-table-sheet-panel';

  this.fieldContainer = document.createElement('div');
  this.fieldContainer.className = 'gc-table-sheet-field-container';
  const fieldHeader = document.createElement('span');
  fieldHeader.className = 'gc-table-sheet-field-header';
  fieldHeader.textContent = ttext('fields', 'Fields');
  const addCalc = document.createElement('span');
  addCalc.className = 'gc-table-sheet-add-calculate-column';
  addCalc.title = ttext('addCalc', 'Add Calculated Column');
  addCalc.setAttribute('role', 'button');
  addCalc.addEventListener('click', () => this.addCalculateRow());
  fieldHeader.append(addCalc);
  this.fieldPanel = document.createElement('div');
  this.fieldPanel.className = 'gc-table-sheet-field-panel gc-no-user-select';
  this.fieldContainer.append(fieldHeader, this.fieldPanel);

  this.groupPanel = document.createElement('div');
  this.groupPanel.className = 'gc-table-sheet-group-panel';
  const groupHeader = document.createElement('span');
  groupHeader.className = 'gc-table-sheet-group-header';
  groupHeader.textContent = ttext('groups', 'Groups');
  this.groupList = document.createElement('ul');
  this.groupList.className = 'gc-table-sheet-group-list';
  this.groupList.setAttribute('role', 'listbox');
  this.groupList.setAttribute('aria-label', ttext('groups', 'Groups'));
  this.groupPanel.append(groupHeader, this.groupList);

  const cross = document.createElement('div');
  cross.className =
    'gc-table-sheet-group-panel gc-table-sheet-cross-panel gc-table-sheet-cross-column gc-table-sheet-hidden';
  const crossHeader = document.createElement('span');
  crossHeader.className = 'gc-table-sheet-group-header';
  crossHeader.textContent = ttext('cross', 'Cross');
  const crossDetail = document.createElement('div');
  crossDetail.className = 'gc-table-sheet-cross-column-detail';
  cross.append(crossHeader, crossDetail);

  this.summary = document.createElement('div');
  this.summary.className = 'gc-table-sheet-summary-container';

  const fake = document.createElement('div');
  fake.className = 'fake-ftb-workbook';
  fake.style.display = 'none';

  this.root.append(
    this.fieldContainer,
    this.groupPanel,
    cross,
    this.summary,
    fake,
  );
  this.host.append(this.root);
  this.host.addEventListener('dragover', this.hostDragOver);
  this.host.addEventListener('drop', this.hostDrop);
  this.layout();
  if (typeof ResizeObserver !== 'undefined') {
    this.resize = new ResizeObserver(() => this.layout());
    this.resize.observe(this.host);
  }
  this.bindDocumentDrag();
}

export function layout(this: PanelState): void {
  const height =
    this.host.clientHeight || this.root.getBoundingClientRect().height || 500;
  const fieldArea = this.options.fieldAreaVisible !== false;
  const groupArea = this.options.groupAreaVisible !== false;
  let fields = fieldArea ? Math.round(height * 0.4) : 0;
  let groups = groupArea ? Math.round(height * 0.3) : 0;
  if (fieldArea && !groupArea) fields = height;
  if (!fieldArea && groupArea) groups = Math.round(height * 0.5);
  this.fieldContainer.style.height = fields + 'px';
  this.fieldContainer.style.display = fieldArea ? '' : 'none';
  this.groupPanel.style.height = groups + 'px';
  this.groupPanel.style.display = groupArea ? '' : 'none';
  this.summary.style.height =
    Math.max(0, height - fields - groups - (fieldArea && groupArea ? 10 : 8)) +
    'px';
  this.summary.style.display = fieldArea || groupArea ? '' : 'none';
}
