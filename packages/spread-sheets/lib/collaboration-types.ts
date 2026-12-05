export interface CollaborationPermission {
  mode?: number;
  viewModePermissions?: number;
}

export interface CollaborationPresence {
  user?: { id: string; name?: string; color?: string };
  status?: {
    selections?: {
      selections?: {
        row: number;
        col: number;
        rowCount: number;
        colCount: number;
      }[];
      sheetId?: string;
    };
  };
}

export interface CollaborationUser {
  id: string;
  name?: string;
  color?: string;
  permission?: CollaborationPermission;
  [key: string]: unknown;
}

export interface ChangeSetOp {
  type: number;
  sheetName: string;
  row: number;
  col: number;
  value: unknown;
}

export interface ChangeSet {
  ops: ChangeSetOp[];
}

export interface CollaborationType {
  uri?: string;
  transform?: (
    op1: ChangeSet,
    op2: ChangeSet,
    side: 'left' | 'right',
  ) => ChangeSet;
  transformX?: (
    op1: ChangeSet,
    op2: ChangeSet,
    side: 'left' | 'right',
  ) => ChangeSet[];
}
