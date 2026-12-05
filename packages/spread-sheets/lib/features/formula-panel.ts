import { type Workbook } from '../workbook.ts';
import { type EventInfo, type ModelEvent } from '../events.ts';
import { CommandManager } from '../commands.ts';
import { ltext } from '../localization.ts';
import { instanceProperties } from '../not-implemented.ts';
import {
  registerControl,
  unregisterControl,
  findControl as findRegistered,
} from './controls.ts';
import { type FormulaEditorOptions } from './formula-panel-types.ts';
import { Commands } from './formula-panel-commands.ts';
import {
  formulaEditorAttach,
  formulaEditorDetachEvents,
  formulaEditorRefresh,
  formulaEditorReadCell,
  formulaEditorCommitToActiveCell,
} from './formula-panel-binding.ts';
import { formulaEditorFormat } from './formula-panel-format.ts';
import { formulaEditorToggleReferences } from './formula-panel-toggle.ts';
import {
  formulaEditorOpenHints,
  formulaEditorCloseHints,
  formulaEditorShowHintsLive,
  formulaEditorExitEdit,
} from './formula-panel-hints.ts';

function hostElement(host: HTMLElement | string): HTMLElement {
  const element =
    typeof host === 'string' ? document.getElementById(host) : host;
  if (!element) throw new Error('Control host not found');
  return element;
}

/**
 * Cerca un FormulaEditor sull'esatto elemento host o per il suo id.
 * @param {HTMLElement | string} host - Elemento host o suo id.
 * @returns {FormulaEditor | undefined} - L'editor o undefined se sull'host non è registrato un FormulaEditor.
 * @throws se l'id di tipo stringa non corrisponde a un elemento.
 */
export function findControl(
  host: HTMLElement | string,
): FormulaEditor | undefined {
  const control = findRegistered(host);
  return control instanceof FormulaEditor ? control : undefined;
}

/**
 * Editor di formule su più righe con formattazione, suggerimenti sulle funzioni e un gestore dei comandi indipendente.
 * Collegalo a un workbook per seguire la cella attiva; distruggilo quando rimuovi l'host.
 * @example
 * const editor = new GC.Spread.Sheets.FormulaPanel.FormulaEditor(host);
 * editor.attach(workbook);
 * editor.text('=SUM(A1:A3)');
 * editor.format();
 */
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
    const selection = (
      info.newSelections as
        { row: number; column?: number; col?: number }[] | undefined
    )?.[0];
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
    panel.className = 'sheetsmith-formula-panel';
    const input = document.createElement('textarea');
    input.className = 'sheetsmith-formula-panel-input';
    input.spellcheck = false;
    input.setAttribute('role', 'textbox');
    input.setAttribute(
      'aria-label',
      ltext('controls.formulaPanel', 'Formula panel'),
    );
    input.addEventListener('input', () => this.showHintsLive());
    panel.appendChild(input);
    this.host.appendChild(panel);
    this.panel = panel;
    this.input = input;
  }

  /** Legge o sostituisce il testo nel buffer dell'editor; impostare il testo non scrive direttamente in una cella. */
  text(value?: string): string {
    if (value !== undefined) this.input.value = value;
    return this.input.value;
  }

  /** Attaches the panel to a workbook: it follows the active cell until detached. */
  attach(workbook: Workbook): void {
    formulaEditorAttach(this, workbook);
  }

  /** Interrompe l'ascolto degli eventi del workbook senza rimuovere il DOM dell'editor né cancellare il testo. */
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

  /** Riformatta il testo della formula con regole sugli spazi e impostazioni opzionali di larghezza e indentazione; non è un parser sintattico. */
  format(): void {
    formulaEditorFormat(this);
  }

  /** Restituisce il gestore locale dell'editor per azioni come confermare il contenuto, formattare e cambiare il tipo dei riferimenti. */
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

  /** Scollega gli eventi, rimuove i suggerimenti, ripristina i figli originali dell'host e rimuove l'editor dal registro. */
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
