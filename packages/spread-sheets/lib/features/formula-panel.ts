import { type Workbook } from '../workbook.ts';
import { type EventInfo, type ModelEvent } from '../events.ts';
import { CommandManager } from '../commands.ts';
import { ltext } from '../localization.ts';
import { instanceProperties } from '../not-implemented.ts';
import { registerControl, unregisterControl, findControl as findRegistered } from './controls.ts';
import { type FormulaEditorOptions } from './formula-panel-types.ts';
import { Commands } from './formula-panel-commands.ts';
import { formulaEditorAttach, formulaEditorDetachEvents, formulaEditorRefresh, formulaEditorReadCell, formulaEditorCommitToActiveCell } from './formula-panel-binding.ts';
import { formulaEditorFormat } from './formula-panel-format.ts';
import { formulaEditorToggleReferences } from './formula-panel-toggle.ts';
import { formulaEditorOpenHints, formulaEditorCloseHints, formulaEditorShowHintsLive, formulaEditorExitEdit } from './formula-panel-hints.ts';

function hostElement(host: HTMLElement | string): HTMLElement {
  const element = typeof host === 'string' ? document.getElementById(host) : host;
  if (!element) throw new Error('Control host not found');
  return element;
}

/** `GC.Spread.Sheets.FormulaPanel.findControl`: look up the editor registered for a host. */
export function findControl(host: HTMLElement | string): FormulaEditor | undefined {
  const control = findRegistered(host);
  return control instanceof FormulaEditor ? control : undefined;
}

export class FormulaEditor {
  /**
   * Panel options (`tabSize`, `formatWidthLimit`). Declared through a prototype
   * accessor (instanceProperties, like `Range.row`): the constructor's own-field
   * assignment shadows it, while the coverage report reads the descriptor.
   */
  declare options: FormulaEditorOptions;
  private host: HTMLElement;
  private input: HTMLTextAreaElement;
  private panel: HTMLElement;
  private hints?: HTMLElement;
  private original: Node[];
  private wb?: Workbook;
  private bound = (_event: ModelEvent, info: EventInfo) => {
    // ActiveCell is only reassigned after SelectionChanged fires, so follow the
    // event's new selection top-left (falls back to the active cell).
    // EventInfo is intentionally open; SelectionChanged supplies this structural range payload.
    const selection = (info.newSelections as { row: number; column?: number; col?: number }[] | undefined)?.[0];
    const col = selection?.column ?? selection?.col;
    if (selection && col !== undefined) this.readCell(selection.row, col);
    else this.refresh();
  };
  private manager?: CommandManager;

  constructor(host: HTMLElement, options?: FormulaEditorOptions) {
    this.host = hostElement(host);
    this.original = [...this.host.childNodes];
    this.options = { ...options };
    registerControl(this.host, this);
    const panel = document.createElement('div');
    panel.className = 'opensheets-formula-panel';
    const input = document.createElement('textarea');
    input.className = 'opensheets-formula-panel-input';
    input.spellcheck = false;
    input.setAttribute('role', 'textbox');
    input.setAttribute('aria-label', ltext('controls.formulaPanel', 'Formula panel'));
    input.addEventListener('input', () => this.showHintsLive());
    panel.appendChild(input);
    this.host.appendChild(panel);
    this.panel = panel;
    this.input = input;
  }

  /** Gets/sets the formula text shown by the panel. */
  text(value?: string): string {
    if (value !== undefined) this.input.value = value;
    return this.input.value;
  }

  /** Attaches the panel to a workbook: it follows the active cell until detached. */
  attach(workbook: Workbook): void {
    formulaEditorAttach(this, workbook);
  }

  detach(): void {
    this.detachEvents();
  }

  private detachEvents(): void {
    formulaEditorDetachEvents(this);
  }

  /** Reloads the panel text from the active cell (formula when one exists). */
  refresh(): void {
    formulaEditorRefresh(this);
  }

  private readCell(row: number, col: number): void {
    formulaEditorReadCell(this, row, col);
  }

  /** Normalizes whitespace around operators and arguments. */
  format(): void {
    formulaEditorFormat(this);
  }

  commandManager(): CommandManager {
    if (!this.manager) {
      this.manager = new CommandManager();
      for (const [name, command] of Object.entries(Commands)) {
        this.manager.register(name, { execute: () => command.execute(this) });
      }
    }
    return this.manager;
  }

  /** @internal Rewrites relative <-> absolute references in the panel text. */
  private toggleReferences(): void {
    formulaEditorToggleReferences(this);
  }

  /** @internal Writes the panel content into the workbook's active cell. */
  private commitToActiveCell(): void {
    formulaEditorCommitToActiveCell(this);
  }

  /** @internal Opens a plain function-name hint list over the input (own DOM). */
  private openHints(): void {
    formulaEditorOpenHints(this);
  }

  private closeHints(): void {
    formulaEditorCloseHints(this);
  }

  private showHintsLive(): void {
    formulaEditorShowHintsLive(this);
  }

  /** @internal Ends the edit gesture: commits the cell, blurs and re-syncs the text. */
  private exitEdit(): void {
    formulaEditorExitEdit(this);
  }

  destroy(): void {
    this.detachEvents();
    this.closeHints();
    this.panel.remove();
    this.host.replaceChildren(...this.original);
    unregisterControl(this.host);
    this.manager = undefined;
  }
}

instanceProperties(FormulaEditor, 'options');

export type { FormulaEditorOptions } from './formula-panel-types.ts';

export type { FormulaEditorCommand } from './formula-panel-types.ts';

export { Commands } from './formula-panel-commands.ts';
