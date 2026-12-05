import { instanceProperties } from '../not-implemented.ts';

export interface IFunctionDescription {
  description: string;
  parameters: { name: string; repeatable?: boolean; optional?: boolean }[];
}

/** Structural interface the engine uses for custom functions. */
export interface CalcFunction {
  name: string;
  minArgs: number;
  maxArgs: number;
  evaluate(...args: unknown[]): unknown;
  acceptsArray?(argIndex: number): boolean;
  acceptsError?(argIndex: number): boolean;
  acceptsReference?(argIndex: number): boolean;
  acceptsMissingArgument?(argIndex: number): boolean;
  isBranch?(): boolean;
  isContextSensitive?(): boolean;
  isVolatile?(): boolean;
  findTestArgument?(): number;
  findBranchArgument?(result: unknown): number;
  evaluateMode?(): number;
  interval?(): number;
}

/**
 * The trial's `addCustomFunction` rejects anything that is not a registered
 * function object - `wb.addCustomFunction('NAME', fn, 1, 1)` (the pre-15 legacy
 * form) throws `invalid custom function`.
 */
export function assertCustomFunction(fn: unknown): void {
  // Inspect structural custom functions without a class check or an additional property trap.
  if (
    !fn ||
    typeof fn !== 'object' ||
    typeof (fn as { evaluate?: unknown }).evaluate !== 'function'
  )
    throw new Error('invalid custom function');
}

/**
 * Classe base di una funzione personalizzata per le formule. Ridefinisci evaluate e registra
 * l'istanza su un foglio, un workbook o nel registro globale Functions.
 * @remarks minArgs e maxArgs guidano la validazione delle formule, non impongono il numero di argomenti a runtime.
 * @example
 * class Double extends GC.Spread.CalcEngine.Functions.Function {
 *   constructor() { super('DOUBLE', 1, 1); }
 *   evaluate(value: number) { return value * 2; }
 * }
 * workbook.addCustomFunction(new Double());
 */
export class Function {
  name: string;
  minArgs: number;
  maxArgs: number;
  typeName = 'Function';
  private readonly functionDescription?: IFunctionDescription;
  constructor(
    name = '',
    minArgs = 0,
    maxArgs = 0,
    description?: IFunctionDescription,
  ) {
    this.name = name ?? '';
    this.minArgs = minArgs;
    this.maxArgs = maxArgs;
    this.functionDescription = description;
  }
  /** Restituisci true per ricevere una matrice bidimensionale per questo argomento con indice a partire da zero. */
  acceptsArray(_argIndex: number): boolean {
    return false;
  }
  /** Restituisci true per evitare la normale conversione a scalare di questo argomento, inclusi i valori di errore. */
  acceptsError(_argIndex: number): boolean {
    return false;
  }
  /** @remarks Non implementato come controllo: gli argomenti mancanti arrivano a evaluate indipendentemente da questo flag. */
  acceptsMissingArgument(_argIndex: number): boolean {
    return false;
  }
  /** Restituisci true per ricevere il riferimento del motore anziché il valore della cella. */
  acceptsReference(_argIndex: number): boolean {
    return false;
  }
  description(): IFunctionDescription {
    return this.functionDescription ?? { description: '', parameters: [] };
  }
  /** Implementa qui il calcolo; le eccezioni del codice utente diventano errori di cella. */
  evaluate(..._args: unknown[]): unknown {
    return undefined;
  }
  /** Per i rami a valutazione differita, restituisci l'indice (a partire da zero) dell'argomento da valutare in base al valore del test, oppure -1. */
  findBranchArgument(_test: unknown): number {
    return -1;
  }
  /** Indice a partire da zero dell'argomento di test valutato per primo quando isBranch restituisce true. */
  findTestArgument(): number {
    return 0;
  }
  /** Abilita la valutazione differita del solo test e del ramo selezionato. */
  isBranch(): boolean {
    return false;
  }
  /** Se true, evaluate riceve un oggetto di contesto prima degli argomenti della formula. */
  isContextSensitive(): boolean {
    return false;
  }
  /** Contrassegna come volatili le formule che usano questa funzione durante la registrazione delle dipendenze. */
  isVolatile(): boolean {
    return false;
  }
  /** @remarks Non implementato: il core non esegue il calcolo tramite worker. */
  supportCalcWorker(): boolean {
    return false;
  }
}

// TASK 102: `name`/`minArgs`/`maxArgs`/`typeName` are declared data properties; the standard
// lazy prototype accessors keep the member descriptors on the class, and every instance stores
// its own values from the constructor.
instanceProperties(Function, 'name', 'minArgs', 'maxArgs', 'typeName');
