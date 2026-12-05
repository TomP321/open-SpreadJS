import type { CommandOptions } from '../commands.ts';
import type { CellData } from '../sheet-common.ts';
import type { Workbook } from '../workbook.ts';
import type { Worksheet } from '../worksheet.ts';
import { snapshotCells } from './capture.ts';
import { diffSnapshots, type CellChange } from './diff.ts';
import { restoreCell } from './restore.ts';

interface TxnFrame {
  options: CommandOptions;
  snapshots: Map<string, Map<string, CellData>>;
}

const openTransactions = new WeakMap<Workbook, TxnFrame[]>();

function frames(workbook: Workbook): TxnFrame[] {
  let list = openTransactions.get(workbook);
  if (!list) openTransactions.set(workbook, (list = []));
  return list;
}

function transactionSheets(
  workbook: Workbook,
  options: CommandOptions,
): Worksheet[] {
  const value = options.sheetName;
  if (value === undefined || value === null) return [];
  const names = Array.isArray(value) ? value : [value];
  const out: Worksheet[] = [];
  for (const name of names) {
    const sheet = workbook.getSheetFromName(String(name));
    if (sheet && !out.includes(sheet)) out.push(sheet);
  }
  return out;
}

/**
 * Avvia la registrazione delle modifiche alle celle per un comando personalizzato,
 * acquisendo i dati sparsi delle celle del viewport nei fogli esistenti indicati in options.sheetName.
 * @remarks Parziale: non registra modifiche strutturali o cambi di nome dei fogli.
 * @param {Workbook} context - Workbook di cui acquisire i fogli.
 * @param {CommandOptions} options - Opzioni del comando; sheetName può indicare un foglio o un array di fogli.
 */
export function startTransaction(
  context: Workbook,
  options: CommandOptions,
): void {
  const stack = frames(context);
  const snapshots = new Map<string, Map<string, CellData>>();
  for (const sheet of transactionSheets(context, options))
    snapshots.set(sheet.name(), snapshotCells(sheet));
  stack.push({ options, snapshots });
}

/**
 * Chiude l'ultima transazione aperta. Solo la transazione più esterna
 * registra le differenze, sullo stesso oggetto opzioni passato a startTransaction.
 * @param {Workbook} context - Workbook della transazione.
 * @param {CommandOptions} _options - Opzioni del comando (non usate in chiusura).
 */
export function endTransaction(
  context: Workbook,
  _options: CommandOptions,
): void {
  const stack = openTransactions.get(context);
  if (!stack || !stack.length) return;
  const frame = stack.pop()!;
  // Nested transactions record into the outermost frame only (trial).
  if (stack.length) return;
  for (const [name, before] of frame.snapshots) {
    const sheet = context.getSheetFromName(name);
    if (!sheet) continue;
    const changes = diffSnapshots(before, snapshotCells(sheet));
    frame.options[`changes${name}`] = changes;
  }
}

/**
 * Ripristina i dati precedenti delle celle registrati nelle opzioni del comando, inclusi
 * formule e stili, e pianifica il ricalcolo e il ridisegno. Non produce effetti per fogli
 * mancanti o opzioni prive di modifiche registrate.
 * @param {Workbook} context - Workbook da ripristinare.
 * @param {CommandOptions} options - Opzioni contenenti le modifiche registrate.
 */
export function undoTransaction(
  context: Workbook,
  options: CommandOptions,
): void {
  for (const key of Object.keys(options)) {
    if (!key.startsWith('changes')) continue;
    const sheet = context.getSheetFromName(key.slice('changes'.length));
    if (!sheet) continue;
    // Undo options carry the cell-change records captured by endTransaction.
    const changes = options[key] as CellChange[];
    if (!Array.isArray(changes)) continue;
    for (const change of changes) restoreCell(sheet, change, true);
  }
}
