import type { ReportChanges } from './changes.ts';
import type {
  Sheet,
  Pending,
  Claim,
  Rule,
  Field,
  Cell,
  ResolveRecord,
} from './change-types.ts';

export interface ChangeState {
  originals: Map<string, unknown>;
  pendings: Pending[];
  deletes: Claim[];
  sheet: Sheet;
  rules: () => object[] | undefined;
  resolve?: ResolveRecord;
  primaryValues(row: number, rule: Rule): Map<string, unknown>;
  editedRows(): number[];
  rowEdited(row: number): boolean;
  dropEditedCells(row: number): void;
  recordCells(row: number, fields: Field[]): Map<string, Cell>;
  shift(row: number, delta: 1 | -1): void;
}

export function changeState(changes: ReportChanges): ChangeState {
  // The helpers execute on the original instance. TypeScript's private members
  // cannot be expressed structurally outside the class, which retains ownership.
  return changes as unknown as ChangeState;
}
