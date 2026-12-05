import type { Workbook } from './workbook.ts';
import { GC as Enums } from './generated/enums.ts';
import { UserManager } from './user-manager.ts';
import type {
  CollaborationPermission,
  CollaborationPresence,
  CollaborationUser,
  ChangeSetOp,
  ChangeSet,
  CollaborationType,
} from './collaboration-types.ts';
import {
  SET_VALUE_OP,
  installCollaborationMethods,
} from './collaboration-methods.ts';

/**
 * Gestisce lo stato locale della collaborazione nel workbook, la registrazione in batch e il ripristino degli snapshot.
 * @remarks Parziale: nessuna sincronizzazione in rete, risoluzione dei conflitti, applicazione dei permessi o rappresentazione delle presenze remote.
 * @example
 * workbook.collaboration.startBatchOp();
 * workbook.getActiveSheet().setValue(0, 0, 'Draft');
 * workbook.collaboration.endBatchOp();
 */
export class Collaboration {
  private permission: CollaborationPermission = {
    mode: Enums.Spread.Sheets.Collaboration.BrowsingMode.edit,
  };
  private presences: CollaborationPresence[] = [];
  private user?: CollaborationUser;
  private handlers: ((changeSet: ChangeSet) => void)[] = [];
  private types: CollaborationType[] = [];
  private batch: ChangeSetOp[] | undefined;

  constructor(private readonly workbook: Workbook) {}

  /** Riapplica le operazioni sui valori per nome del foglio e indici di cella a partire da zero. Ignora gli altri codici operazione e i fogli mancanti; riapplica le formule testuali come valori. */
  applyChangeSet(changeSet: ChangeSet): void {
    for (const op of changeSet?.ops ?? []) {
      if (op.type !== SET_VALUE_OP) continue; // other op kinds: recorded partial (server-side semantics)
      const sheet = this.workbook.getSheetFromName(op.sheetName);
      if (!sheet) continue;
      sheet.setValue(op.row, op.col, op.value);
    }
  }

  /** Chiude il batch corrente e consegna sincronicamente le modifiche agli handler registrati, anche se il batch è vuoto. */
  endBatchOp(): void {
    if (!this.batch) return;
    const changeSet: ChangeSet = { ops: this.batch };
    this.batch = undefined;
    for (const sheet of this.workbook.sheets) sheet._collabRecord = false;
    for (const handler of [...this.handlers]) handler(changeSet);
  }

  /** Avvia il caricamento di una copia dello snapshot JSON; il metodo ritorna prima del completamento del caricamento asincrono del workbook. */
  fromSnapshot(snapshot: object): void {
    if (snapshot === undefined || snapshot === null) return;
    void this.workbook.fromJSON(structuredClone(snapshot));
  }

  /** Restituisce una copia indipendente dei metadati dei permessi memorizzati. */
  getPermission(): CollaborationPermission {
    return structuredClone(this.permission);
  }

  /** Restituisce una copia indipendente dei record di presenza remota memorizzati. */
  getPresences(): CollaborationPresence[] {
    return structuredClone(this.presences);
  }

  /** Restituisce l’utente memorizzato oppure un’identità ospite da UserManager con i permessi correnti. */
  getUser(): CollaborationUser {
    if (this.user) return structuredClone(this.user);
    // Deprecated alias: the current user resolved through GC.Spread.Common.
    // UserManager plus the workbook permission.
    const id = UserManager.current()!;
    return { id, name: 'Guest', permission: structuredClone(this.permission) };
  }

  /** Aggiunge un handler di completamento del batch; non esiste una corrispondente API di disiscrizione. */
  onChangeSet(onOpHandler: (changeSet: ChangeSet) => void): void {
    if (typeof onOpHandler === 'function') this.handlers.push(onOpHandler);
  }

  /** @remarks Parziale: memorizza il descrittore di trasformazione fornito, ma non invoca mai le sue funzioni di risoluzione dei conflitti. */
  registerCollaborationType(type: CollaborationType): void {
    this.types.push(type);
  }

  /** Memorizza i metadati dei permessi; non limita modifiche o comandi interattivi. */
  setPermission(permission: CollaborationPermission): void {
    this.permission = { ...permission };
  }

  /** Sostituisce i record di presenza locali con una copia; non disegna le selezioni remote. */
  setPresences(presences: CollaborationPresence[]): void {
    this.presences = structuredClone(presences ?? []);
  }

  /** Memorizza una copia dell’identità e sostituisce i metadati dei permessi se l’utente li fornisce. */
  setUser(user: CollaborationUser): void {
    this.user = structuredClone(user);
    if (user?.permission) this.permission = { ...user.permission };
  }
}

installCollaborationMethods(Collaboration.prototype);
