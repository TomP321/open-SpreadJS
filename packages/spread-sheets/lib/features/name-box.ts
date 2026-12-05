import { type Workbook } from '../workbook.ts';
import { Events } from '../events.ts';
import { sparklineRange } from './sparklines.ts';
import { columnLabel } from '../rendering.ts';
import { instanceProperties } from '../not-implemented.ts';
import { ctext } from './control-captions.ts';
import { controls, hostElement } from './control-registry.ts';

/** Input for the active A1 address, navigation to ranges and creation of workbook-level names from the selection. Dispose when removing the host. */
export class NameBox {
  /** Navigation/name-creation switches and initial name-list indicator configuration; dropdown height is in CSS pixels. */
  options: { dropDownMaxHeight?: number; enableAddCustomName?: boolean; enableNavigateToRange?: boolean; showCustomNameListIndicator?: boolean };
  private host: HTMLElement;
  private input: HTMLInputElement;
  private original: Node[];
  private abort = new AbortController();
  private bound = () => this.refresh();
  constructor(host: HTMLElement | string, private workbook: Workbook, options = {}) {
    this.host = hostElement(host); this.original = [...this.host.childNodes]; this.options = { dropDownMaxHeight: 300, enableAddCustomName: true, enableNavigateToRange: true, showCustomNameListIndicator: true, ...options };
    this.input = document.createElement('input'); this.input.className = 'opensheets-name-input'; this.input.setAttribute('aria-label', ctext('nameBox', 'Name box')); const container = document.createElement('div'); container.className = 'opensheets-name-container'; container.append(this.input); this.host.replaceChildren(container); controls.set(this.host, this);
    if (this.options.showCustomNameListIndicator) { const arrow = document.createElement('button'); arrow.className = 'opensheets-name-arrow'; arrow.setAttribute('aria-label', ctext('names', 'Names')); arrow.addEventListener('click', () => { const existing = this.host.querySelector('.opensheets-name-list'); if (existing) { existing.remove(); return; } const list = document.createElement('div'); list.className = 'opensheets-name-list'; list.setAttribute('role', 'listbox'); list.style.maxHeight = `${this.options.dropDownMaxHeight}px`; for (const name of [...workbook.getCustomNames(), ...workbook.getActiveSheet().getCustomNames()]) { const button = document.createElement('button'); button.textContent = name.getName(); button.setAttribute('role', 'option'); button.addEventListener('click', () => { this.input.value = name.getName(); this.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); list.remove(); }); list.append(button); } this.host.append(list); }, { signal: this.abort.signal }); container.append(arrow); }
    this.input.addEventListener('keydown', e => { if (e.key === 'Escape') { this.refresh(); workbook.focus(); } if (e.key !== 'Enter') return; e.preventDefault(); const text = this.input.value, sheet = workbook.getActiveSheet();
      try { const name = sheet.getCustomName(text) ?? workbook.getCustomName(text), ref = name ? (name._formulaText() || String(name.getExpression())).replace(/^=/, '') : text; const parsed = sparklineRange(ref); const target = parsed.sheetName ? workbook.getSheetFromName(parsed.sheetName) : sheet; if (target && this.options.enableNavigateToRange) { if (target !== sheet) workbook.setActiveSheet(target.name()); target.setActiveCell(parsed.range.row, parsed.range.col); target.setSelection(parsed.range.row, parsed.range.col, parsed.range.rowCount, parsed.range.colCount); target.showCell(parsed.range.row, parsed.range.col); } }
      catch { if (this.options.enableAddCustomName && /^[A-Za-z_][\w.]*$/.test(text)) { const r = sheet.getSelections()[0]; workbook.addCustomName(text, `${columnLabel(r.col)}${r.row + 1}:${columnLabel(r.col + r.colCount - 1)}${r.row + r.rowCount}`, 0, 0); } }
      this.refresh(); workbook.focus();
    }, { signal: this.abort.signal });
    for (const event of [Events.SelectionChanged, Events.ActiveSheetChanged]) workbook.bind(event, this.bound); this.refresh();
  }
  getHost(): HTMLElement { return this.host; }
  /** Displays the current active-cell A1 address, regardless of a custom name for that cell. */
  refresh(): void { const s = this.workbook.getActiveSheet(); this.input.value = `${columnLabel(s.getActiveColumnIndex())}${s.getActiveRowIndex() + 1}`; }
  /** Unbinds selection events, aborts DOM listeners, restores original children and unregisters the host. */
  dispose(): void { for (const event of [Events.SelectionChanged, Events.ActiveSheetChanged]) this.workbook.unbind(event, this.bound); this.abort.abort(); this.host.replaceChildren(...this.original); controls.delete(this.host); }
}



// `NameBox.options` is a declared data property: the constructor stores the
// options object on the instance; the lazy prototype accessor gives the member
// its own descriptor (TASK 105), replacing the former `NotImplemented` fallback.
instanceProperties(NameBox, 'options');
