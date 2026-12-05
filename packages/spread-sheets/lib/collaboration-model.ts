import type { Workbook } from './workbook.ts';
import { GC as Enums } from './generated/enums.ts';
import { UserManager } from './user-manager.ts';
import type { CollaborationPermission, CollaborationPresence, CollaborationUser, ChangeSetOp, ChangeSet, CollaborationType } from './collaboration-types.ts';
import { SET_VALUE_OP, installCollaborationMethods } from './collaboration-methods.ts';

/**
 * Workbook-local collaboration state, batch recording and snapshot replay.
 * @remarks Partial: no network synchronization, conflict resolution, permission enforcement or remote presence rendering.
 * @example
 * workbook.collaboration.startBatchOp();
 * workbook.getActiveSheet().setValue(0, 0, 'Draft');
 * workbook.collaboration.endBatchOp();
 */
export class Collaboration {
  private permission: CollaborationPermission = { mode: Enums.Spread.Sheets.Collaboration.BrowsingMode.edit };
  private presences: CollaborationPresence[] = [];
  private user?: CollaborationUser;
  private handlers: ((changeSet: ChangeSet) => void)[] = [];
  private types: CollaborationType[] = [];
  private batch: ChangeSetOp[] | undefined;

  constructor(private readonly workbook: Workbook) {}

  /** Replays value operations by sheet name and zero-based cell indices. Other operation codes and missing sheets are ignored; formula strings are replayed as values. */
  applyChangeSet(changeSet: ChangeSet): void {
    for (const op of changeSet?.ops ?? []) {
      if (op.type !== SET_VALUE_OP) continue; // other op kinds: recorded partial (server-side semantics)
      const sheet = this.workbook.getSheetFromName(op.sheetName);
      if (!sheet) continue;
      sheet.setValue(op.row, op.col, op.value);
    }
  }

  /** Closes the current batch and synchronously delivers its changes to registered handlers, including an empty batch. */
  endBatchOp(): void {
    if (!this.batch) return;
    const changeSet: ChangeSet = { ops: this.batch };
    this.batch = undefined;
    for (const sheet of this.workbook.sheets) sheet._collabRecord = false;
    for (const handler of [...this.handlers]) handler(changeSet);
  }

  /** Starts loading a cloned JSON snapshot; the method returns before the asynchronous workbook load completes. */
  fromSnapshot(snapshot: object): void {
    if (snapshot === undefined || snapshot === null) return;
    void this.workbook.fromJSON(structuredClone(snapshot));
  }

  /** Returns a detached copy of the stored permission metadata. */
  getPermission(): CollaborationPermission {
    return structuredClone(this.permission);
  }

  /** Returns a detached copy of the stored remote presence records. */
  getPresences(): CollaborationPresence[] {
    return structuredClone(this.presences);
  }

  /** Returns the stored user or a guest identity from UserManager with the current permission. */
  getUser(): CollaborationUser {
    if (this.user) return structuredClone(this.user);
    // Deprecated alias: the current user resolved through GC.Spread.Common.
    // UserManager plus the workbook permission.
    const id = UserManager.current()!;
    return { id, name: 'Guest', permission: structuredClone(this.permission) };
  }

  /** Appends a batch-completion handler; there is no corresponding unsubscribe API here. */
  onChangeSet(onOpHandler: (changeSet: ChangeSet) => void): void {
    if (typeof onOpHandler === 'function') this.handlers.push(onOpHandler);
  }

  /** @remarks Partial: stores the supplied transform descriptor but never invokes its conflict-resolution functions. */
  registerCollaborationType(type: CollaborationType): void {
    this.types.push(type);
  }

  /** Stores permission metadata; does not restrict edits or interactive commands. */
  setPermission(permission: CollaborationPermission): void {
    this.permission = { ...permission };
  }

  /** Replaces the local presence records with a clone; does not draw remote selections. */
  setPresences(presences: CollaborationPresence[]): void {
    this.presences = structuredClone(presences ?? []);
  }

  /** Stores a cloned identity and replaces permission metadata if the user supplies it. */
  setUser(user: CollaborationUser): void {
    this.user = structuredClone(user);
    if (user?.permission) this.permission = { ...user.permission };
  }
}

installCollaborationMethods(Collaboration.prototype);
