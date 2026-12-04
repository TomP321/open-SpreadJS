import type { Workbook } from './workbook.ts';
import { GC as Enums } from './generated/enums.ts';
import { UserManager } from './user-manager.ts';
import type { CollaborationPermission, CollaborationPresence, CollaborationUser, ChangeSetOp, ChangeSet, CollaborationType } from './collaboration-types.ts';
import { SET_VALUE_OP, installCollaborationMethods } from './collaboration-methods.ts';

export class Collaboration {
  private permission: CollaborationPermission = { mode: Enums.Spread.Sheets.Collaboration.BrowsingMode.edit as number };
  private presences: CollaborationPresence[] = [];
  private user?: CollaborationUser;
  private handlers: ((changeSet: ChangeSet) => void)[] = [];
  private types: CollaborationType[] = [];
  private batch: ChangeSetOp[] | undefined;

  constructor(private readonly workbook: Workbook) {}

  applyChangeSet(changeSet: ChangeSet): void {
    for (const op of changeSet?.ops ?? []) {
      if (op.type !== SET_VALUE_OP) continue; // other op kinds: recorded partial (server-side semantics)
      const sheet = this.workbook.getSheetFromName(op.sheetName);
      if (!sheet) continue;
      sheet.setValue(op.row, op.col, op.value);
    }
  }

  endBatchOp(): void {
    if (!this.batch) return;
    const changeSet: ChangeSet = { ops: this.batch };
    this.batch = undefined;
    for (const sheet of this.workbook.sheets) sheet._collabRecord = false;
    for (const handler of [...this.handlers]) handler(changeSet);
  }

  fromSnapshot(snapshot: object): void {
    if (snapshot === undefined || snapshot === null) return;
    void this.workbook.fromJSON(structuredClone(snapshot) as never);
  }

  getPermission(): CollaborationPermission {
    return structuredClone(this.permission);
  }

  getPresences(): CollaborationPresence[] {
    return structuredClone(this.presences);
  }

  getUser(): CollaborationUser {
    if (this.user) return structuredClone(this.user);
    // Deprecated alias: the current user resolved through GC.Spread.Common.
    // UserManager plus the workbook permission.
    const id = UserManager.current()!;
    return { id, name: 'Guest', permission: structuredClone(this.permission) };
  }

  onChangeSet(onOpHandler: (changeSet: ChangeSet) => void): void {
    if (typeof onOpHandler === 'function') this.handlers.push(onOpHandler);
  }

  registerCollaborationType(type: CollaborationType): void {
    this.types.push(type);
  }

  setPermission(permission: CollaborationPermission): void {
    this.permission = { ...permission };
  }

  setPresences(presences: CollaborationPresence[]): void {
    this.presences = structuredClone(presences ?? []);
  }

  setUser(user: CollaborationUser): void {
    this.user = structuredClone(user);
    if (user?.permission) this.permission = { ...user.permission };
  }
}

installCollaborationMethods(Collaboration.prototype);
