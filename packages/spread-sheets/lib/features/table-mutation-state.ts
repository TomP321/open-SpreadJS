import type { Table } from './table-model.ts';

interface TableMutationMembers {
  _rangeError(name: 'col' | 'row'): Error;
  _paramIndex(value: unknown, name: 'col' | 'row'): number;
  _checkMoveConflict(
    axis: 'row' | 'col',
    sourceStart: number,
    sourceEnd: number,
    delta: number,
    crossStart: number,
    crossEnd: number,
  ): void;
  _nextColumnId(): number;
  _blankColumnName(
    insertAt: number,
    offsetInBlock: number,
    originalColCount: number,
    originalHeaders: string[],
    originalBlankIndices: Set<number>,
    leftNeighborName: string | undefined,
    leftIsBlank: boolean,
    usedNames: Set<string>,
  ): string;
  _shiftDirtyRows(index: number, amount: number, remove: boolean): void;
}

export type TableMutationState = Omit<Table, never> & TableMutationMembers;

export function tableMutationState(table: Table): TableMutationState {
  // Internal view of the same receiver; keeps private methods on the original prototype.
  return table as unknown as TableMutationState;
}
