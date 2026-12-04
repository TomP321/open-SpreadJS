import { type Workbook } from '../workbook.ts';
import { Events, type EventInfo, type ModelEvent } from '../events.ts';
import { FormulaHints } from './formula-hints.ts';
import { controls, hostElement } from './control-registry.ts';
import { formulaTextBoxText, formulaTextBoxPaint, formulaTextBoxSetOffset, formulaTextBoxCaret } from './formula-text-box-text.ts';
import { formulaTextBoxWorkbook } from './formula-text-box-workbook.ts';
import { formulaTextBoxRefresh, formulaTextBoxKey } from './formula-text-box-edit.ts';

export interface FunctionDescription { name?: string; description?: string; parameters?: { name: string; optional?: boolean; repeatable?: boolean }[] }

export class FormulaTextBox {
  private wb?: Workbook;
  private automatic = true;
  private help = true;
  private input?: HTMLInputElement | HTMLTextAreaElement | HTMLElement;
  private hints?: FormulaHints;
  private descriptions = new Map<string, FunctionDescription>();
  private abort = new AbortController();
  private original: Node[];
  private host: HTMLElement;
  private bound = () => this.refresh();
  private editChanged = (_event: ModelEvent, info: EventInfo) => { if (typeof info.editingText === 'string' && this.text() !== info.editingText) { this.text(info.editingText); const input = this.input; if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) input.setSelectionRange(input.value.length, input.value.length); else if (input) { const range = document.createRange(); range.selectNodeContents(input); range.collapse(false); const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range); } } };
  constructor(host: HTMLElement, readonly options: { rangeSelectMode?: boolean; absoluteReference?: boolean; needSheetName?: boolean } = {}) {
    this.host = hostElement(host); this.original = [...this.host.childNodes]; controls.set(this.host, this);
  }
  autoComplete(value?: boolean): boolean { if (value !== undefined) this.automatic = value; return this.automatic; }
  showHelp(value?: boolean): boolean { if (value !== undefined) this.help = value; return this.help; }
  add(description: FunctionDescription | FunctionDescription[]): void { for (const d of Array.isArray(description) ? description : [description]) if (d.name) this.descriptions.set(d.name.toUpperCase(), d); }
  remove(name: string): void { this.descriptions.delete(name.toUpperCase()); }
  text(value?: string): string {
    return formulaTextBoxText(this, value);
  }
  /** Re-render the formula text as syntax-coloured spans, restoring the caret when focused. */
  private paint(caret?: number): void {
    formulaTextBoxPaint(this, caret);
  }
  private setOffset(offset: number): void {
    formulaTextBoxSetOffset(this, offset);
  }
  workbook(value?: Workbook): Workbook | undefined {
    return formulaTextBoxWorkbook(this, value);
  }
  refresh(ignoreEditing = false): void {
    formulaTextBoxRefresh(this, ignoreEditing);
  }
  private key(event: KeyboardEvent): void {
    formulaTextBoxKey(this, event);
  }
  private caret(): number {
    return formulaTextBoxCaret(this);
  }
  private showSuggestions(): void {
    this.hints?.update(this.text(), this.caret(), this.automatic, this.help);
  }
  destroy(): void { if (this.wb) { for (const event of [Events.SelectionChanged, Events.ActiveSheetChanged, Events.ValueChanged, Events.EditEnded]) this.wb.unbind(event, this.bound); this.wb.unbind(Events.EditChange, this.editChanged); } this.abort.abort(); this.hints?.close(); if (this.input !== this.host) this.host.replaceChildren(...this.original); controls.delete(this.host); this.wb = undefined; }
}
